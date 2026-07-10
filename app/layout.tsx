import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://35mm.example.com"),
  title: {
    default: "35mm — Cinematic Photography, South India",
    template: "%s · 35mm",
  },
  description:
    "35mm is a premium photography studio covering weddings, festivals, portraits and events across Telangana, Andhra Pradesh, Karnataka, Tamil Nadu and Kerala. Cinematic colour, honest emotion.",
  keywords: [
    "wedding photography south india", "hyderabad photographer",
    "candid wedding photography", "pre-wedding shoot", "35mm studio",
  ],
  openGraph: {
    title: "35mm — Cinematic Photography, South India",
    description: "Press the shutter. Step inside a cinematic photography experience.",
    type: "website",
    locale: "en_IN",
    siteName: "35mm",
  },
  twitter: {
    card: "summary_large_image",
    title: "35mm — Cinematic Photography, South India",
    description: "Press the shutter. Step inside a cinematic photography experience.",
  },
  icons: { icon: "/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0b0a08",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Space+Grotesk:wght@300;400;500&family=IBM+Plex+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
