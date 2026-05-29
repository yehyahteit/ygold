/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow images from gold-related sources
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'dubaicityofgold.com' },
    ],
  },
  // API rewrites for cleaner URLs (optional)
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type' },
          { key: 'Cache-Control', value: 'no-store, must-revalidate' },
        ],
      },
    ];
  },
  // Next.js 14: external packages for server components
  serverExternalPackages: ['cheerio', 'node-cache'],
};

module.exports = nextConfig;
