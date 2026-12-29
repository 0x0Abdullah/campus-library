import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PGlite ships WebAssembly; keep it as a server-side external package
  // instead of letting the bundler try to rewrite it.
  serverExternalPackages: ["@electric-sql/pglite"],
};

export default nextConfig;
