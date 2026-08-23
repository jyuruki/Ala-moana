import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://ala-moana.insub.chatgpt.site"),
  title: "Ala Moana · Walk the Center",
  description: "Explore an unofficial, researched, walkable 3D recreation of Ala Moana Center on Oʻahu—from Centerstage and the koi gardens to all four levels and the parking structures.",
  openGraph: {
    title: "Ala Moana · Walk the Center",
    description: "A researched, walkable 3D recreation of Oʻahu's landmark open-air shopping center.",
    type: "website",
    url: "https://ala-moana.insub.chatgpt.site",
    images: [{ url: "https://ala-moana.insub.chatgpt.site/og.png", width: 1672, height: 941, alt: "Ala Moana walkable 3D recreation at blue hour" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ala Moana · Walk the Center",
    description: "Explore the mall, grounds, landmarks and parking in a researched browser-based 3D recreation.",
    images: ["https://ala-moana.insub.chatgpt.site/og.png"],
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
