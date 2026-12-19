import type { Metadata } from "next";
import { Fraunces, Work_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const workSans = Work_Sans({
  variable: "--font-work-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
});

const title = "Rikesh Puri | Co-founder & COO at Yukta Applications";
const description = "Software, operations and farming in Nepal. Explore Rikesh Puri’s work at Yukta Applications and his personal engineering projects.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.rikeshpuri.com.np"),
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: { type: "profile", title, description, url: "/", images: ["/cover.jpg"] },
  twitter: { card: "summary_large_image", title, description, images: ["/cover.jpg"] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${workSans.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body id="top" className="min-h-full flex flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
