import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DesignNest — Digital assets for ambitious creators",
  description: "Discover premium Canva templates, social media kits, reel bundles and AI prompts at DesignNest."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
