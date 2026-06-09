
"use client";

import { Group, Button, ActionIcon } from "@mantine/core";
import { useThemeStore } from "@/store/theme-store";
import { IconSun, IconMoon } from "@tabler/icons-react";

export default function ThemeSwitcher() {
  // Use your Zustand store instead of Mantine's hook
  const { colorScheme, setColorScheme, setPrimaryColor } = useThemeStore();

  const toggleTheme = () => {
    setColorScheme(colorScheme === "dark" ? "light" : "dark");
  };

  return (
    <Group gap="xs">
      {/* Toggle Dark/Light */}
      <ActionIcon 
        variant="default" 
        size="lg" 
        onClick={toggleTheme}
        title="Toggle color scheme"
      >
        {colorScheme === "dark" ? <IconSun size={18} /> : <IconMoon size={18} />}
      </ActionIcon>

      {/* Primary Color Switches */}
      <Button size="xs" color="cyan" onClick={() => setPrimaryColor("#06b6d4")}>
        Cyan
      </Button>
      <Button size="xs" color="indigo" onClick={() => setPrimaryColor("#6366f1")}>
        Indigo
      </Button>
      <Button size="xs" color="purple" onClick={() => setPrimaryColor("#a855f7")}>
        Purple
      </Button>
    </Group>
  );
}