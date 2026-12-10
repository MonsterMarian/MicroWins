import type { NextConfig } from "next";

/**
 * Statický export do `out/` - Capacitor appku servíruje ze souborů v telefonu,
 * žádný Node server tam neběží. `trailingSlash` proto, aby každá routa měla
 * vlastní `index.html`, který WebView najde.
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Web na slashunderscore.com/mw/app staví s MW_BASE_PATH=/mw/app (skript v repu slashunderscore); APK bez něj.
  ...(process.env.MW_BASE_PATH ? { basePath: process.env.MW_BASE_PATH } : {}),
};

export default nextConfig;
