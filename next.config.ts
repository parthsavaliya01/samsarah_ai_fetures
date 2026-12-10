import type { NextConfig } from "next";

// Static export: `next build` writes plain HTML, CSS and JS to out/ — no server, no database,
// no secrets. Vercel (or any static host) serves it as-is.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
