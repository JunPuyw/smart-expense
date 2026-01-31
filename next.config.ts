import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",          // BẮT BUỘC để export static
  reactStrictMode: true,
  images: {
    unoptimized: true,       // Android WebView không hỗ trợ Image Optimization
  },
  trailingSlash: true,       // Tránh lỗi route trong WebView
};

export default nextConfig;
