import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Faizal Unplugged",
  description: "Faizal's Black Hole Simulator",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
       <meta name="monetag"
       content="790a37d53c4cb0ffa465d025a82b21a1"></meta>
       <script src="https://quge5.com//88/tag.min.js" data-zone="328421" async data-cfasync="false"></script>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
