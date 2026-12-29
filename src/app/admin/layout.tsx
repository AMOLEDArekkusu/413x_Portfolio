import type { Metadata } from "next";

// Applies to every page under this segment. The matching X-Robots-Tag header
// (which also covers the route handlers) is set in next.config.js.
export const metadata: Metadata = {
  title: "Restricted",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    nocache: true,
    googleBot: { index: false, follow: false, noarchive: true, nosnippet: true, noimageindex: true },
  },
};

export default function RestrictedLayout({ children }: { children: React.ReactNode }) {
  return children;
}
