import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    /** ISO instant at build; diagnostics only (launch countdown uses DEFAULT_LAUNCH_AT_ISO when env unset). */
    NEXT_PUBLIC_BUILD_TIMESTAMP: new Date().toISOString(),
  },
};

export default nextConfig;
