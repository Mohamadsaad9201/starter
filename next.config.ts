import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Drop the `X-Powered-By: Next.js` response header.
  poweredByHeader: false,

  // The dev-mode badge, off. It sits in the bottom-left corner — the one corner
  // this design puts the standfirst and the explore link in — so it covers the
  // work on every phone screenshot and reads as a layout bug that is not there.
  // Development only; production never rendered it.
  devIndicators: false,

  compiler: {
    // Strip `console.*` from production bundles, keeping error/warn for
    // monitoring. Left on in dev so logs stay available.
    removeConsole:
      process.env.NODE_ENV === "production"
        ? { exclude: ["error", "warn"] }
        : false,
  },

  images: {
    // Modern formats — smaller than JPEG/PNG; the browser picks what it supports.
    formats: ["image/avif", "image/webp"],
    // Breakpoints `next/image` uses to build `srcset`. `deviceSizes` covers
    // full-width images (aligned with the adaptive-grid breakpoints + retina);
    // `imageSizes` covers smaller, fixed-width images and icons.
    deviceSizes: [360, 640, 768, 1024, 1280, 1440, 1920, 2560],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    // Every quality a `quality` prop is allowed to ask for. Next 16 ignores any
    // value not listed here and silently falls back to 75, which is what was
    // happening to the two hero photographs: both are grainy by design, and
    // film grain is the first thing lossy compression breaks up once the card
    // is scaled to fill the screen.
    qualities: [75, 95],
  },

  // React Compiler (automatic memoisation) is an opt-in performance win.
  // It requires the `babel-plugin-react-compiler` dev dependency and routes
  // the build through Babel — enable once installed:
  // reactCompiler: true,
};

export default nextConfig;
