import type { Metadata } from "next";
import "@fontsource/manrope/500.css";
import "@fontsource/manrope/700.css";
import "@fontsource/space-grotesk/600.css";

import "./globals.css";
import { ServiceWorkerRegistration } from "@/components/providers/service-worker-registration";

export const metadata: Metadata = {
  title: {
    default: "Pickleball Tracker",
    template: "%s | Pickleball Tracker",
  },
  description:
    "Track pickleball games, spot weekly trends, and get simple coaching suggestions.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    title: "Pickleball Tracker",
    capable: true,
    statusBarStyle: "default",
  },
  icons: {
    icon: "/icon",
    apple: "/apple-icon",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full font-sans">
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
