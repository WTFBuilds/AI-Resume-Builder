import path from "node:path";
import type { NextConfig } from "next";

// Vercel manages the output itself; standalone is for our Docker/ECS path.
const isVercel = process.env.VERCEL === "1";

const config: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: path.resolve(__dirname, "../.."),
  output: isVercel ? undefined : "standalone",
  serverExternalPackages: ["puppeteer-core", "mongodb"],
  transpilePackages: [
    "@airesume/db",
    "@airesume/auth",
    "@airesume/templates",
    "@airesume/ui",
  ],
  eslint: { ignoreDuringBuilds: true },
};

export default config;
