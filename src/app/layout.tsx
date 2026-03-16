import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CleanCheck — Proof Your Cleaners Actually Cleaned",
  description: "Stop losing clients to 'you didn't clean that.' CleanCheck gives cleaning companies photo-verified proof of every job, automatically.",
  keywords: "cleaning service verification, janitorial proof of work, cleaning documentation, before after photos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
