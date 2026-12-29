import type { Viewport } from "next";
import { VT323, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

// VT323 mimics an old 8x16 CRT terminal glyph — used only for large display
// text, where its pixel character reads as intentional rather than a bug.
const vt323 = VT323({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// No metadata here on purpose: public pages set theirs in (site), and anything
// defined at the root would leak onto the restricted routes too.

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // lets env(safe-area-inset-*) report the notch / home-indicator areas
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${vt323.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-full antialiased" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
