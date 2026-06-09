
import { create } from "zustand";
import { persist } from "zustand/middleware";

type LayoutType = "vertical" | "collapsed";
type DensityType = "compact" | "wide";

type ThemeState = {
  colorScheme: "light" | "dark";
  primaryColor: string;
  layout: LayoutType;
  density: DensityType;

  setColorScheme: (v: "light" | "dark") => void;
  setPrimaryColor: (v: string) => void;
  setLayout: (v: LayoutType) => void;
  setDensity: (v: DensityType) => void;
  // NEW: Hydrate the whole store from API
  setEntireTheme: (state: Partial<Omit<ThemeState, 'setColorScheme' | 'setPrimaryColor' | 'setLayout' | 'setDensity' | 'setEntireTheme'>>) => void;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      colorScheme: "light",
      primaryColor: "#282A42",
      layout: "vertical",
      density: "wide",

      setColorScheme: (v) => set({ colorScheme: v }),
      setPrimaryColor: (v) => set({ primaryColor: v }),
      setLayout: (v) => set({ layout: v }),
      setDensity: (v) => set({ density: v }),
      
      // Implementation of the mass-updater
      setEntireTheme: (newState) => set((state) => ({ ...state, ...newState })),
    }),
    {
      name: "theme-storage",
    }
  )
);