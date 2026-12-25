import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev"],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/templates",
        destination: "/invites",
        permanent: true,
      },
    ];
  },
};

const config = async () => {
  if (process.env.ANALYZE === "true") {
    // Dynamically import to avoid compile dependency during normal execution
    const withBundleAnalyzer = (await import("@next/bundle-analyzer")).default;
    return withBundleAnalyzer({ enabled: true })(nextConfig);
  }
  return nextConfig;
};

export default config;

