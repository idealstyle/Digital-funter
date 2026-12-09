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
    images: [{ url: "/digital-funter-mark.svg", width: 900, height: 240, alt: "Digital Funter logo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Funter — Open-Source AI Assistant",
    description: "Explore. Learn. Grow. An open-source multilingual AI assistant.",
    images: ["/digital-funter-mark.svg"],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Digital Funter" },
  icons: {
    icon: [{ url: "/digital-funter-mark.svg", type: "image/svg+xml" }],
    shortcut: "/digital-funter-mark.svg",
    apple: [{ url: "/digital-funter-mark.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#536a82",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
