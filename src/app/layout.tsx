import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const fixel = localFont({
  src: [
    { path: './fonts/FixelVariable.ttf', weight: '400 700', style: 'normal' },
    { path: './fonts/FixelVariableItalic.ttf', weight: '400 700', style: 'italic' },
  ],
})

export const metadata: Metadata = {
  title: "Foundry Packages Viewer",
  description: "View and manage your Foundry VTT packages",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fixel.className} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
