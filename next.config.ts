import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["mongoose"],
  allowedDevOrigins: ["27.252.115.97/32"],
};

export default nextConfig;
