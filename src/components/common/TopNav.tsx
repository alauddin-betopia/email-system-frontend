"use client";

import { useAuthStore } from "@/store/auth-store";
import { useThemeStore } from "@/store/theme-store";
import { useGetSingleUser } from "@/lib/api/user.api";
import { useRBAC } from "@/hooks/useRBAC";
import { 
    Paper, Group, Stack, Badge, Indicator, Avatar, 
    Text, Menu, UnstyledButton, rem, Skeleton 
} from "@mantine/core";
import { useRouter } from "next/navigation";
import { AiOutlineUser, AiOutlineLock } from "react-icons/ai";
import { BsEnvelopeCheck } from "react-icons/bs";
import { MdOutlineSettingsSuggest } from "react-icons/md";

export default function TopNav() {
    const router = useRouter();
    const { hasRole } = useRBAC();
    const { user: authUser, roles, logout } = useAuthStore();
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    // Fetch the latest user data from the API
    const { data: userData, isLoading } = useGetSingleUser(authUser?.id);
    console.log('UD',userData)

    return (
    <Paper
    shadow="xs"
    radius="md"
    p="sm"
    withBorder
    style={{
        backgroundColor: isDark ? "#1e1e2d" : "#ffffff",
        borderColor: isDark ? "#2d2d3f" : "#f1f1f1",
    }}
>
    {/* 1. Changed align to "center" for vertical alignment */}
    {/* 2. justify="flex-end" keeps everything on the right side of the Paper */}
    <Group justify="flex-end" align="center" gap="md">
        
        {/* Text Section */}
        <Stack gap={0}>
            {isLoading ? (
                <Skeleton height={15} width={100} radius="xl" />
            ) : (
                /* 3. Changed text-center to text-right so it aligns toward the Avatar */
                <div className="text-right">
                    <Text fw={700} size="sm" c="#595959" style={{ lineHeight: 1.2 }}>
                        {userData?.company?.company_name || authUser?.company?.company_name || ""}
                    </Text>
                    <Text fw={700} size="xs" c="gray.7">
                       Role: {roles?.[0] || "Staff"}
                    </Text>
                </div>
            )}
        </Stack>

        {/* Avatar Section */}
        <Menu shadow="md" width={200} position="bottom-end" transitionProps={{ transition: 'pop-top-right' }}>
            <Menu.Target>
                <UnstyledButton style={{ borderRadius: '50%', display: 'block' }}>
                    <Indicator
                        inline
                        size={12}
                        offset={4}
                        position="bottom-end"
                        color="blue"
                        withBorder
                        processing
                    >
                        <Avatar
                            src="/images/avatar.png"
                            alt="User"
                            size={40}
                            radius="xl"
                            className="border-2 border-[#696CFF] p-0.5 cursor-pointer"
                        />
                    </Indicator>
                </UnstyledButton>
            </Menu.Target>
            
            <Menu.Dropdown>
                <Menu.Item 
                    leftSection={<AiOutlineUser style={{ width: rem(16), height: rem(16) }} />}
                    onClick={() => router.push("/dashboard/profile")}
                >
                    My Profile
                </Menu.Item>
                <Menu.Item 
                    leftSection={<AiOutlineLock style={{ width: rem(16), height: rem(16) }} />}
                    onClick={() => router.push("/dashboard/profile/change-password")}
                >
                    Change Password
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item 
                    leftSection={<BsEnvelopeCheck style={{ width: rem(16), height: rem(16) }} />}
                    onClick={() => router.push("/dashboard/settings/smtp")}
                >
                    SMTP Setup
                </Menu.Item>
                {hasRole(["Super Admin"]) && (
                <Menu.Item 
                  leftSection={<MdOutlineSettingsSuggest style={{ width: rem(16), height: rem(16) }} />}
                  onClick={() => router.push("/dashboard/settings/application")}
                >
                 Application Setup
               </Menu.Item>
                )}
                <Menu.Divider />
                <Menu.Item 
                    color="red"
                    onClick={() => logout()}
                >
                    Logout
                </Menu.Item>
            </Menu.Dropdown>
        </Menu>
    </Group>
</Paper>
    );
}