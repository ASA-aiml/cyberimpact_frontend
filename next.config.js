// next.config.js
const withPWA = require("next-pwa")({
  dest: "public",
  // By default, disable in dev. Set PWA_DEV=1 to test PWA locally.
  disable: process.env.NODE_ENV === "development", // ✅ disable in dev
  register: true,
  skipWaiting: true,
});

const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {

    ignoreBuildErrors: true,
  },
  // App Router is enabled by default in Next 13+, nothing special needed here.
  // You can add any other Next config as required.
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
};

module.exports = withPWA(nextConfig);