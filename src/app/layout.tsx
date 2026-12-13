import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Think / AI | Knowledge check",
  description: "A focused AI literacy quiz with a post-quiz learning assistant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}