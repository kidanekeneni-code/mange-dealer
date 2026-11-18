import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mengistu Dealer Platform",
  description:
    "A personal dealer platform for listings, requests, booking, and client contact.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}