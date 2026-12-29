import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    remotePatterns: supabaseUrl
      ? [new URL("/storage/v1/object/public/posters/**", supabaseUrl)]
      : [],
    // Next.js blocks images from local addresses. Allow them only for a local Supabase.
    dangerouslyAllowLocalIP: supabaseUrl?.startsWith("http://127.0.0.1"),
  },
  experimental: {
    // Posters can be 4 MB. The rest is room for the other form fields.
    serverActions: { bodySizeLimit: "4.4mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
