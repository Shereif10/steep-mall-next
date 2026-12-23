import type { NextConfig } from "next";

/* PAGES_BASE is set only when building for GitHub Pages: plain files, served from a folder named after the repository */
const base = process.env.PAGES_BASE;

const nextConfig: NextConfig = base
  ? { output: "export", basePath: base, trailingSlash: true, env: { NEXT_PUBLIC_BASE: base } }
  : { redirects: async () => [{ source: "/", destination: "/en", permanent: false }] };

export default nextConfig;
