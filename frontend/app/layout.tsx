import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Digital Funter — Open-Source AI Assistant",
    template: "%s | Digital Funter",
  },
  description: "An open-source AI assistant for accessible learning, research, planning, and responsible everyday help.",
  applicationName: "Digital Funter",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://ideal-source.vercel.app"),
  openGraph: {
    title: "Digital Funter — Open-Source AI Assistant",
    description: "Explore. Learn. Grow. An open-source multilingual AI assistant.",
    siteName: "Digital Funter",
    type: "website",
    images: [{ url: "/logo.svg", width: 900, height: 240, alt: "Digital Funter logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Funter — Open-Source AI Assistant",
    description: "Explore. Learn. Grow. An open-source multilingual AI assistant.",
    images: ["/logo.svg"],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Digital Funter" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    shortcut: "/icon.svg",
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#6d28d9",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
