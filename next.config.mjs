/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  // PGlite ships a WASM build that must stay external to the server bundle.
  // It is only ever imported by the local-development database fallback.
  serverExternalPackages: ['@electric-sql/pglite'],
  images: {
    unoptimized: true,
  },
}

export default nextConfig
