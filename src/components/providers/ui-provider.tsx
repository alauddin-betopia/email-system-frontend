
"use client";

import { MantineProvider, createTheme, Box, MantineColorsTuple } from "@mantine/core";
import { ModalsProvider } from "@mantine/modals";
import { Notifications } from "@mantine/notifications";
import { PropsWithChildren, useEffect, useState } from "react";
import { useThemeStore } from "@/store/theme-store";
// import ThemeSync from "./ThemeSync";

const baseTheme = createTheme({
  fontFamily: "Inter, sans-serif",
});

export default function UIProvider({ children }: PropsWithChildren) {
  const [mounted, setMounted] = useState(false);
  const store = useThemeStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(store.colorScheme);
    root.style.setProperty("--primary", store.primaryColor);

    root.classList.remove("compact-mode", "wide-mode", "layout-vertical", "layout-collapsed");
    root.classList.add(`${store.density}-mode`);
    root.classList.add(`layout-${store.layout}`);
  }, [mounted, store.colorScheme, store.primaryColor, store.density, store.layout]);

  if (!mounted) {
    return null;
  }

  // Create the 10-shade tuple correctly without using 'any'
  // MantineColorsTuple is a built-in type that expects exactly 10 strings
  const customColorTuple: MantineColorsTuple = Array(10).fill(store.primaryColor) as unknown as MantineColorsTuple;

  return (
    <MantineProvider
      forceColorScheme={store.colorScheme}
      theme={{
        ...baseTheme,
        primaryColor: "custom",
        colors: {
          custom: customColorTuple,
        },
        defaultRadius: store.density === "compact" ? "xs" : "md",
      }}
    >
      <ModalsProvider>
        <Notifications position="top-right" />
        
        <style jsx global>{`
          .compact-mode table td, 
          .compact-mode table th {
            padding: 6px 10px !important;
            font-size: 13px !important;
          }
          .compact-mode .mantine-Stack-root { gap: 8px !important; }
          .compact-mode .mantine-Group-root { gap: 8px !important; }
          .compact-mode .mantine-Paper-root { padding: 12px !important; }
        `}</style>

        <Box className={`main-content-wrapper ${store.density}-mode`}>
          {/* <ThemeSync /> */}
          {children}
        </Box>
      </ModalsProvider>
    </MantineProvider>
  );
}