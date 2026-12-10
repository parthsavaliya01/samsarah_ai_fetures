import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML, CSS and JS to out/ — no server, no database,
// no secrets. Vercel (or any static host) serves it as-is.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Pin the project root to this folder, so a stray lockfile in a parent folder is never picked up.
  turbopack: { root: __dirname },
};

export default nextConfig;
