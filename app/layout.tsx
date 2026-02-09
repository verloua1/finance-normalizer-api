import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Finance Normalizer API",
  description: "Normalize bank & card transactions to clean merchant names and categories. Pay per use.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
