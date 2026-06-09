"use client";
import {
  Drawer,
  Stack,
  Text,
  Divider,
  useMantineColorScheme,
  Box,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
// import ThemeSwitcher from "./theme/theme-switcher";
import ThemeCustomizer from "./ThemeCustomizer";

export default function SettingsSidebar() {
  const [opened, { open, close }] = useDisclosure(false);
  const { colorScheme, setColorScheme } = useMantineColorScheme();

  return (
    <>
      {/* 1. Floating Trigger Button - Fixed to viewport corner */}
      {/* <ActionIcon
        variant="filled"
        size="xl"
        radius="xl"
        color="blue"
        onClick={open}
        style={{
          position: "fixed",
          bottom: rem(24),
          right: rem(24),
          zIndex: 9999, // Ensure it sits above tables and modals
          boxShadow: "0 8px 24px rgba(0,0,0,0.2)",
        }}
      >
        <FiSettings size={24} style={{ animation: "spin 4s linear infinite" }} />
      </ActionIcon> */}

      <style jsx global>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      {/* 2. Global Settings Drawer */}
      <Drawer
        opened={opened}
        onClose={close}
        title={<Text fw={700} size="lg">Application Settings</Text>}
        position="right"
        padding="xl"
        size="md"
        transitionProps={{ transition: 'slide-left', duration: 250 }}
        styles={{
          content: {
            backgroundColor: '#333', // blue-400
          },
          header: {
            backgroundColor: '#333', // blue-500
            color: 'white',
          },
          title: {
            color: 'white',
          },
          close: {
            color: 'white',
          },
        }}
      >
        <Stack gap="xl">
          <Divider />
          <Box>
            {/* <ThemeSwitcher/> */}
            <ThemeCustomizer/>
          </Box>
        </Stack>
      </Drawer>
    </>
  );
}