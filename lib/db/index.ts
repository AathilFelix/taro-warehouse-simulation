import type { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

type Db = Awaited<ReturnType<typeof drizzle<typeof schema>>>;

let _db: Db | null = null;
let _connecting: Promise<Db> | null = null;

/**
 * Returns a lazy-initialized Drizzle instance.
 *
 * With DATABASE_URL set we connect to Neon — this is the only path that ever
 * runs in production. Without it, and outside production, we fall back to an
 * embedded PGlite database so the app is usable locally with no external
 * service. PGlite is real Postgres (WASM), so the pg-core schema and the
 * existing migrations run against it unchanged.
 */
export async function getDb() {
  if (_db) return _db;
  // Concurrent callers must share one connection attempt; PGlite start-up and
  // migration are slow enough that parallel server actions would otherwise
  // race to create separate instances over the same data directory.
  if (!_connecting) {
    _connecting = connect().then((db) => {
      _db = db;
      _connecting = null;
      return db;
    }).catch((err) => {
      _connecting = null;
      throw err;
    });
  }
  return _connecting;
}

async function connect(): Promise<Db> {
  if (process.env.DATABASE_URL) {
    const { neon } = await import('@neondatabase/serverless');
    const { drizzle: drizzleInit } = await import('drizzle-orm/neon-http');
    return drizzleInit(neon(process.env.DATABASE_URL), { schema });
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(
      'DATABASE_URL is not set. The embedded PGlite fallback is for local development only.',
    );
  }

  return connectPglite();
}

/**
 * Local-only embedded Postgres. Data persists under .pglite/ so a restart
 * keeps your projects; delete that directory to start clean.
 */
async function connectPglite(): Promise<Db> {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle: drizzleInit } = await import('drizzle-orm/pglite');
  const path = await import('node:path');

  const dataDir = process.env.PGLITE_DATA_DIR ?? path.join(process.cwd(), '.pglite');
  const client = new PGlite(dataDir);

  await applyMigrations(client);

  const db = drizzleInit(client, { schema });

  console.info(`[db] Using embedded PGlite at ${dataDir} (no DATABASE_URL set)`);

  // Both drivers are Postgres over the same schema; the repository layer only
  // uses dialect-generic query builders, so treating them as one type here
  // keeps the 300+ call sites free of driver-specific branching.
  return db as unknown as Db;
}

/**
 * Applies lib/db/migrations in journal order, tracked in a local-only table.
 *
 * Drizzle's own migrator sends each file as a single prepared statement, which
 * Postgres rejects for multi-statement files ("cannot insert multiple commands
 * into a prepared statement"). PGlite's `exec` accepts them, so we drive the
 * journal ourselves. This deliberately keeps its own bookkeeping table rather
 * than touching drizzle's — the migration files stay byte-identical, so the
 * hashes recorded against the production Neon database remain valid.
 */
async function applyMigrations(client: {
  exec: (sql: string) => Promise<unknown>;
  query: <T>(sql: string) => Promise<{ rows: T[] }>;
}) {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');

  const dir = path.join(process.cwd(), 'lib/db/migrations');
  const journal = JSON.parse(
    await fs.readFile(path.join(dir, 'meta/_journal.json'), 'utf8'),
  ) as { entries: { idx: number; tag: string }[] };

  await client.exec(
    'CREATE TABLE IF NOT EXISTS __local_migrations (tag text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now());',
  );
  const { rows } = await client.query<{ tag: string }>(
    'SELECT tag FROM __local_migrations;',
  );
  const applied = new Set(rows.map((r) => r.tag));

  for (const entry of [...journal.entries].sort((a, b) => a.idx - b.idx)) {
    if (applied.has(entry.tag)) continue;
    const sql = await fs.readFile(path.join(dir, `${entry.tag}.sql`), 'utf8');
    await client.exec(sql);
    await client.exec(
      `INSERT INTO __local_migrations (tag) VALUES ('${entry.tag}');`,
    );
    console.info(`[db] Applied migration ${entry.tag}`);
  }

  // Idempotent supplement for schema that never got a generated migration.
  await client.exec(await fs.readFile(path.join(dir, '../dev-schema.sql'), 'utf8'));
}
