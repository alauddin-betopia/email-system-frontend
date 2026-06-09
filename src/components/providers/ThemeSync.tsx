// "use client";

// import { useEffect } from "react";
// import { useThemeStore } from "@/store/theme-store";
// import { useGetSettings } from "@/lib/api/settings.api";

// export default function ThemeSync() {
//   const { data: settings } = useGetSettings();
//   const setEntireTheme = useThemeStore((state) => state.setEntireTheme);

//   useEffect(() => {
//     if (settings) {
//       // 1. Find the UI Themes setting
//       const uiTheme = settings.find((s) => s.key === "ui_themes");
      
//       if (uiTheme) {
//         // 2. Find the configuration for the "selected" theme key
//         const selectedKey = uiTheme.value.selected;
//         const activeConfig = uiTheme.value.option.find((opt: any) => opt.key === selectedKey);

//         // 3. If config exists, push it into Zustand
//         if (activeConfig?.config?.state) {
//           setEntireTheme(activeConfig.config.state);
//         }
//       }
//     }
//   }, [settings, setEntireTheme]);

//   return null; // This component is strictly for logic
// }







// "use client";

// import { useEffect } from "react";
// import { useThemeStore } from "@/store/theme-store";
// import { useGetSettings } from "@/lib/api/settings.api";

// // Define the shape of the config we are looking for
// interface ThemeConfig {
//   config?: {
//     state?: Record<string, unknown>;
//   };
// }

// export default function ThemeSync() {
//   const { data: settings } = useGetSettings();
//   const setEntireTheme = useThemeStore((state) => state.setEntireTheme);

//   useEffect(() => {
//     if (settings) {
//       // 1. Find the UI Themes setting
//       const uiTheme = settings.find((s) => s.key === "ui_themes");
      
//       if (uiTheme) {
//         // 2. Find the configuration for the "selected" theme key
//         const selectedKey = uiTheme.value.selected;
        
//         // Remove :any. TypeScript knows 'opt' is from the 'option' array.
//         const activeOption = uiTheme.value.option.find((opt) => opt.key === selectedKey);

//         // 3. Cast to our helper interface to access 'config' safely
//         const activeConfig = activeOption as typeof activeOption & ThemeConfig;

//         if (activeConfig?.config?.state) {
//           // Pass the state to Zustand
//           setEntireTheme(activeConfig.config.state);
//         }
//       }
//     }
//   }, [settings, setEntireTheme]);

//   return null; 
// }