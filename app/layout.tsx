import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Space_Grotesk } from "next/font/google";
import "./globals.css";

const bodyFont = Space_Grotesk({
  variable: "--font-body",
  subsets: ["latin"]
});

const displayFont = Instrument_Serif({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"]
});

export const metadata: Metadata = {
  title: "Music Global - Discover Trending Music Worldwide",
  description: "Explore what's trending in music across different countries. Travel the world through sound and discover new artists from every corner of the globe."
};

export const viewport: Viewport = {
  themeColor: "#faf7f4",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${displayFont.variable} bg-app-bg antialiased`}>
        <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top_left,rgba(194,75,40,0.06),transparent_50%),radial-gradient(circle_at_bottom_right,rgba(26,107,92,0.05),transparent_50%)]" />
        <div className="relative">
          {children}
        </div>
      </body>
    </html>
  );
}
