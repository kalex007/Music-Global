import type { Metadata } from "next";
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
  title: "Music Global",
  description: "Travel via music with country-based trending discoveries."
};
export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${bodyFont.variable} ${displayFont.variable}`}>
        {children}
      </body>
    </html>
  );
}