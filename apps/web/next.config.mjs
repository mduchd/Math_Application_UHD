/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || '.next',
  transpilePackages: ['@kid-elearning/types'],
  reactStrictMode: true,
  async redirects() {
    return [{ source: '/life-skills/:path*', destination: '/', permanent: false }];
  },
  webpack: (config, { dev }) => {
    if (dev) {
      // Polling keeps Fast Refresh reliable when Windows file-change events are delayed.
      config.watchOptions = {
        ...config.watchOptions,
        aggregateTimeout: 300,
        poll: 1000,
      };
    }

    return config;
  },
};

export default nextConfig;
