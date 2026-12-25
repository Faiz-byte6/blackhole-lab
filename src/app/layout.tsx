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
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-9022138363662378"
          crossOrigin="anonymous"
        />
        <script data-cfasync="false" src="https://abscloud.org/1/a2b7b6a986d73f13325af348429c6674"></script>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
