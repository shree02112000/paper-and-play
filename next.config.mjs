/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // konva ships an optional node "canvas" dependency we never use in the browser
  webpack: (config) => { config.externals = [...(config.externals || []), { canvas: "canvas" }]; return config; },
};
export default nextConfig;
