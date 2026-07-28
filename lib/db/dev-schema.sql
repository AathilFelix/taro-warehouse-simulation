-- Development-only schema supplement.
--
-- Some tables reached the production Neon database via `drizzle-kit push`
-- rather than a generated migration, so lib/db/migrations does not fully
-- describe lib/db/schema.ts. This file closes that gap for the embedded
-- PGlite database used when DATABASE_URL is unset.
--
-- Every statement must be idempotent — it runs on every local start-up.
-- It is never executed against a real DATABASE_URL. When a table here does
-- get a proper generated migration, delete it from this file.

CREATE TABLE IF NOT EXISTS "comparisons" (
  "id" text PRIMARY KEY NOT NULL,
  "project_id" text NOT NULL REFERENCES "projects"("id") ON DELETE CASCADE,
  "name" text NOT NULL DEFAULT 'Untitled Comparison',
  "position_x" integer,
  "position_y" integer,
  "warehouse_ids" jsonb,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  "updated_at" timestamp with time zone NOT NULL DEFAULT now()
);
