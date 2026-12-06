import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IDEAL SOURCE — Intelligence for Everyone",
  description: "An open-source AI assistant project built for learning, research, and everyday help.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
