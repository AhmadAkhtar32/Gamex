import type { NextConfig } from "next";
//NEw updated
const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "52mb",
    },
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "www\\.gamex\\.pk",
          },
        ],
        destination: "https://gamex.pk/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;