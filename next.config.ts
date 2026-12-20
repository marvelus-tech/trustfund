import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    /** ISO instant at build; used when NEXT_PUBLIC_LAUNCH_AT is unset (14-day default). */
    NEXT_PUBLIC_BUILD_TIMESTAMP: new Date().toISOString(),
  },
};

export default nextConfig;
