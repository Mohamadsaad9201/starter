import type { NextConfig } from "next";
import { fileURLToPath } from "node:url";

const nextConfig: NextConfig = {
  // Static export → `out/`, deployed to Netlify as plain files (Netlify Forms
  // detect the contact form in the exported HTML; no functions needed).
  output: "export",
  // Drop the `X-Powered-By: Next.js` response header.
  poweredByHeader: false,

  // Pin the workspace root to this project. A stray `package-lock.json` in a
  // parent folder makes Next/Turbopack infer the wrong root (and emit a build
  // warning); this anchors it to the app directory.
  turbopack: {
    root: fileURLToPath(new URL(".", import.meta.url)),
  },

  compiler: {
    // Strip `console.*` from production bundles, keeping error/warn for
    // monitoring. Left on in dev so logs stay available.
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },

  images: {
    // A static export has no image optimizer: sources in /public are already
    // sized WebP/JPEG, served as-is.
    unoptimized: true,
    // Modern formats — smaller than JPEG/PNG; the browser picks what it supports.
    formats: ["image/avif", "image/webp"],
    // Breakpoints `next/image` uses to build `srcset`. `deviceSizes` covers
    // full-width images (aligned with the adaptive-grid breakpoints + retina);
    // `imageSizes` covers smaller, fixed-width images and icons.
    deviceSizes: [360, 640, 768, 1024, 1280, 1440, 1920, 2560],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // React Compiler (automatic memoisation) is an opt-in performance win.
  // It requires the `babel-plugin-react-compiler` dev dependency and routes
  // the build through Babel — enable once installed:
  // reactCompiler: true,
};

export default nextConfig;
