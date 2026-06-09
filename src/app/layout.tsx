
import "@mantine/charts/styles.css";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";

import type { Metadata } from "next";
import { Geist, Geist_Mono, Outfit } from "next/font/google";
import "./globals.css";
import "@/styles/theme.css";

import SessionWatcher from "@/components/guards/session-watcher";
import RootProvider from "@/components/providers/root-provider";
import {
  ColorSchemeScript,
  mantineHtmlProps,
} from "@mantine/core";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["100","200","300","400","500","600","700","800","900"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Betopia Limited | Mail Campaign",
  description: "Betopia Limited is a leading provider of innovative solutions, specializing in cutting-edge technology and exceptional services. With a commitment to excellence, we empower businesses to thrive in the digital age through our comprehensive suite of products and services.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${outfit.variable} `} {...mantineHtmlProps}>
      <head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=5"
        />

        <link 
          rel="stylesheet" 
          href="https://cdnjs.cloudflare.com/ajax/libs/jodit/4.0.1/jodit.min.css" 
        />

        {/* ✅ Required for Mantine color scheme */}
        <ColorSchemeScript />

        {/* ✅ Keep session watcher */}
        <SessionWatcher />
      </head>

      <body
        className={"font-outfit antialiased bg-bg text-text"}
        suppressHydrationWarning
      >
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}

