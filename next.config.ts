import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  output: "export",
  basePath: "/pc-anatomy",
  images: { unoptimized: true },
  reactCompiler: true,
};

export default nextConfig;
