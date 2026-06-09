"use client";

import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { Box, Flex } from "@mantine/core";
import { PropsWithChildren, useState } from "react";
import { MdMenu } from "react-icons/md";
import SettingsSidebar from "@/components/SettingsSidebar";
import TopNav from "@/components/common/TopNav";
import Sidebar from "@/components/sidebar/Sidebar";

export default function DashboardLayout({ children }: PropsWithChildren) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const { layout, colorScheme } = useThemeStore();
  const isCollapsed = layout === "collapsed";
  const { accessToken } = useAuthStore();

  if (!accessToken) return null;

  return (
    <Flex className="relative min-h-screen" suppressHydrationWarning>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className={`fixed bottom-6 right-6 z-50 lg:hidden p-4 rounded-full shadow-lg transition-colors ${
          colorScheme === "dark"
            ? "bg-gray-800 text-white hover:bg-gray-700"
            : "bg-black text-white hover:bg-gray-800"
        }`}
        suppressHydrationWarning
      >
        <MdMenu size={24} />
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        setIsMobileOpen={setIsMobileOpen}
      />

      <Flex
        flex={1}
        direction="column"
        className={`w-full overflow-y-auto h-screen transition-all duration-300 sm:mt-8 md:-mt-4 ${
          colorScheme === "dark" ? "bg-gray-900" : "bg-gray-50"
        } p-3 sm:p-4 md:p-6 lg:p-8`}
        suppressHydrationWarning
      >
        <Box mb="sm">
          <TopNav />
        </Box>
        <Box className="w-full max-w-full overflow-x-hidden">{children}</Box>
      </Flex>

      <SettingsSidebar />
    </Flex>
  );
}
