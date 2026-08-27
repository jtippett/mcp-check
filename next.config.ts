import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  // GitHub project sites are served below /<repository>. The current vinext
  // release exports this single-route app correctly with an asset prefix.
  assetPrefix: process.env.PAGES_BASE_PATH ?? "",
};

export default nextConfig;
