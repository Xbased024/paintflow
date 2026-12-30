import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_PAINTFLOW_BASE_PATH ?? "";
const config: NextConfig = {
  poweredByHeader: false,
  devIndicators: false,
  basePath,
  ...(basePath && { output: "export", trailingSlash: true, images: { unoptimized: true } }),
};

export default config;
