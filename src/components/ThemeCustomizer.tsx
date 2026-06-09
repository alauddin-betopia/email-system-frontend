
"use client";

import { useThemeStore } from "@/store/theme-store";
import { Button, Text, Stack, Box } from "@mantine/core";
import { BsArrowsCollapseVertical, BsViewList, BsViewStacked } from "react-icons/bs";
import { CiLight } from "react-icons/ci";
import { LiaExpandSolid } from "react-icons/lia";
import { MdDarkMode } from "react-icons/md";

const COLORS = ["#6366f1", "#22c55e", "#f97316", "#ef4444", "#0ea5e9", "#282A42", "#ffffff"];

export default function ThemeCustomizer() {
  const {
    colorScheme,
    setColorScheme,
    primaryColor,
    setPrimaryColor,
    layout,
    setLayout,
    density,
    setDensity,
  } = useThemeStore();

  return (
    <Stack gap="md">
      <Text fw={600} c="white" size="sm">Theme Customizer</Text>

      {/* Mode */}
      <Box>
        <Text size="xs" c="dimmed" mb={8}>Appearance</Text>
        <div className="flex gap-2">
          <Button
            fullWidth
            size="md"
            variant={colorScheme === "dark" ? "filled" : "light"}
            onClick={() => setColorScheme("light")}
          >
            <span className="mr-5"><CiLight size={20} /></span> Light
          </Button>
          <Button
            fullWidth
            size="md"
            variant={colorScheme === "dark" ? "filled" : "light"}
            onClick={() => setColorScheme("dark")}
          >
            <span className="mr-5"><MdDarkMode size={20} /></span> Dark
          </Button>
        </div>
      </Box>

      {/* Colors */}
      <Box>
        <Text size="xs" c="dimmed" mb={8}>Primary Color</Text>
        <div className="flex flex-wrap gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setPrimaryColor(c)}
              className={`w-6 h-6 rounded-full border-2 transition-transform active:scale-90 ${
                primaryColor === c ? "border-blue-500 scale-110" : "border-transparent"
              }`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </Box>

      {/* Layout */}
      <Box>
        <Text size="xs" c="dimmed" mb={8}>Navigation</Text>
        <div className="flex gap-2">
          <Button
            fullWidth
            size="md"
            variant={layout === "vertical" ? "filled" : "light"}
            onClick={() => setLayout("vertical")}
          >
           <span className="mr-5"><LiaExpandSolid size={20}/></span> Vertical
          </Button>
          <Button
            fullWidth
            size="md"
            variant={layout === "collapsed" ? "filled" : "light"}
            onClick={() => setLayout("collapsed")}
          >
            <span className="mr-5"><BsArrowsCollapseVertical size={20} /></span> Collapsed
          </Button>
        </div>
      </Box>

      {/* Density */}
      <Box>
        <Text size="xs" c="dimmed" mb={8}>Density</Text>
        <div className="flex gap-2">
          <Button
            fullWidth
            size="md"
            variant={density === "compact" ? "filled" : "light"}
            onClick={() => setDensity("compact")}
          >
            <span className="mr-5"><BsViewList size={20} /></span> Compact
          </Button>
          <Button
            fullWidth
            size="md"
            variant={density === "wide" ? "filled" : "light"}
            onClick={() => setDensity("wide")}
          >
            <span className="mr-5"><BsViewStacked size={20} /></span> Wide
          </Button>
        </div>
      </Box>
    </Stack>
  );
}