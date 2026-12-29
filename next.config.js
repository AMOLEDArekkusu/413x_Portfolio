const noIndex = [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive, nosnippet, noimageindex" }];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    // Files uploaded to Vercel Blob; everything else is same-origin.
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  async headers() {
    // ":path*" matches zero or more segments, so this covers /admin itself too.
    return [{ source: "/admin/:path*", headers: noIndex }];
  },
};

module.exports = nextConfig;
