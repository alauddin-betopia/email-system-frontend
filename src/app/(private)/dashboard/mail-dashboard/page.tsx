
"use client";
import React from "react";
import { Box, SimpleGrid, Card, Text, Loader, Center, Paper, Grid } from "@mantine/core";
import { 
    IconUsers, 
    IconPhone, 
    IconTemplate, 
    IconBrandCampaignmonitor, 
    IconUsersGroup 
} from "@tabler/icons-react";
import { useGetDashboard } from "@/lib/api/dashboard.api"; 
import { useThemeStore } from "@/store/theme-store";
import MailingPerformance from "@/components/dashcard/MailingPerformance";
import CampaignDistribution from "@/components/dashcard/CampaignDistribution";
import CampaignTabsTable from "@/components/dashcard/CampaignTabsTable";

export default function DashboardPage() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";
    
    // Fetch data from your dashboard.api.ts
    const { data: rawData, isLoading, error } = useGetDashboard();
    const data = rawData?.data;

    if (isLoading) {
        return (
            <Center h="80vh">
                <Loader color="blue" variant="dots" size="xl" />
            </Center>
        );
    }

    if (error || !data) {
        return (
            <Center h="80vh">
                <Box className="text-center">
                    <Text c="red" fw={700} size="lg">Failed to load dashboard data</Text>
                    <Text c="dimmed" size="sm">Please check your connection or API status.</Text>
                </Box>
            </Center>
        );
    }

    /** * Mapping the Overview Stats
     * This uses exact keys from your "overview" API response
     */
    const mainStats = [
        {
            label: "Total Users",
            value: data.overview.users, // 3
            icon: IconUsers,
            accent: "#22C55E",
            bg: isDark ? "rgba(34, 197, 94, 0.1)" : "#ECFDF5",
        },
        {
            label: "Contacts",
            value: data.overview.contacts, // 3
            icon: IconPhone,
            accent: "#08bdff",
            bg: isDark ? "rgba(8, 189, 255, 0.1)" : "#f0f9ff",
        },
        {
            label: "Contact Groups",
            value: data.overview.contact_groups, // 0
            icon: IconUsersGroup,
            accent: "#7c3aed",
            bg: isDark ? "rgba(124, 58, 237, 0.1)" : "#f5f3ff",
        },
        {
            label: "Templates",
            value: data.overview.templates, // 3
            icon: IconTemplate,
            accent: "#3a74fc",
            bg: isDark ? "rgba(58, 116, 252, 0.1)" : "#f0f4ff",
        },
        {
            label: "Total Campaigns",
            value: data.overview.campaigns, // 14
            icon: IconBrandCampaignmonitor,
            accent: "#f59e0b",
            bg: isDark ? "rgba(245, 158, 11, 0.1)" : "#fffbeb",
        },
    ];

    return (
        <Box p="sm">
            {/* Header Section */}
            <div className="mb-8">
                <h2 className={`text-2xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-gray-700"}`}>
                    Admin / Dashboard
                </h2>
                <Text c="gray.5" size="sm" fw={500}>
                    Showing performance data for {data.overview.campaigns} campaigns.
                </Text>
            </div>

            {/* Stats Grid - 5 Columns Layout */}
            <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 5 }} spacing="lg">
                {mainStats.map((stat, i) => {
                    const Icon = stat.icon;
                    return (
                        <Card 
                            key={i} 
                            radius="lg" 
                            withBorder 
                            className={`transition-all duration-300 hover:-translate-y-1 ${isDark ? "bg-gray-900/50 border-gray-800" : "bg-white border-gray-100"}`}
                        >
                            <div className="flex items-center gap-4 p-1">
                                <div 
                                    className="shrink-0 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm" 
                                    style={{ color: stat.accent, backgroundColor: stat.bg }}
                                >
                                    <Icon size={24} stroke={2} />
                                </div>
                                <div className="flex flex-col">
                                    <Text size="xs" fw={700} c="dimmed" style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        {stat.label}
                                    </Text>
                                    <Text fw={800} size="xl" style={{ color: isDark ? '#fff' : '#222', lineHeight: 1.2 }}>
                                        {stat.value}
                                    </Text>
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </SimpleGrid>

            {/* Top Charts Row */}
            <div className="mt-8">
                <Grid gutter="lg">
                    {/* Mailing Performance: Passing specific email metrics */}
                    <Grid.Col span={{ base: 12, md: 8 }}>
                        <Paper p="md" radius="lg" withBorder bg={isDark ? "gray.9" : "white"}>
                            <MailingPerformance performance={data.email_performance} />
                        </Paper>
                    </Grid.Col>

                    {/* Campaign Distribution: Passing draft/scheduled/completed status */}
                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <Paper p="md" radius="lg" withBorder bg={isDark ? "gray.9" : "white"}>
                            <CampaignDistribution 
                                status={data.campaign_status} 
                                groupsCount={data.overview.contact_groups} 
                            />
                        </Paper>
                    </Grid.Col>
                </Grid>
            </div>

            {/* Bottom Row: Recent Data */}
            <div className="mt-6">
                <Grid gutter="lg">
                    {/* Campaigns Table: Passing the list of recent objects */}
                    <Grid.Col span={{ base: 12, md: 12 }}>
                        <Paper p="md" radius="lg" withBorder bg={isDark ? "gray.9" : "white"}>
                            <CampaignTabsTable campaigns={data.recent_campaigns} />
                        </Paper>
                    </Grid.Col>

                    {/* Side Sidebar: Schedules and Top Groups */}
                    {/* <Grid.Col span={{ base: 12, md: 3 }}>
                        <Paper p="md" radius="lg" withBorder bg={isDark ? "gray.9" : "white"}>
                            <UpcomingSchedules 
                                // schedules={data.upcoming_schedules} 
                                // topGroups={data.top_contact_groups} 
                            />
                        </Paper>
                    </Grid.Col> */}
                </Grid>
            </div>
        </Box>
    );
}