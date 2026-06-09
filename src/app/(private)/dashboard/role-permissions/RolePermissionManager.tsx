"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Box, Checkbox, Group, Button, Text, Divider, ScrollArea,
  Loader, Stack, Paper, Badge, SimpleGrid, TextInput
} from "@mantine/core";
import {
  useGetRolePermissions,
  useSyncRolePermissions,
  TPermission,
  TRole,
} from "@/lib/api/role.api";
import { useThemeStore } from "@/store/theme-store";
import {
  AiOutlineCheckCircle,
  AiOutlineLock,
  AiOutlineSearch,
} from "react-icons/ai";

interface Props {
  role: TRole;
  onClose: () => void;
}

const humanize = (value: string) =>
  value.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());

export default function RolePermissionManager({ role, onClose }: Props) {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  const { data: roleData, isLoading } = useGetRolePermissions(role.id);
  const syncMutation = useSyncRolePermissions();

  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (roleData?.data) {
      const activeOnes = roleData.data
        .filter((p: TPermission) => p.permission_status === true)
        .map((p: TPermission) => p.name);
      
      setSelectedPermissions(activeOnes);
    }
  }, [roleData]);

  const filteredPermissions = useMemo(() => {
    if (!roleData?.data) return [];
    return roleData.data.filter((p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.moduleName?.toLowerCase().includes(search.toLowerCase())
    );
  }, [roleData, search]);

  const groupedPermissions = useMemo(() => {
    return filteredPermissions.reduce((acc, curr) => {
      const moduleName = curr.moduleName || "General";
      acc[moduleName] ??= [];
      acc[moduleName].push(curr);
      return acc;
    }, {} as Record<string, TPermission[]>);
  }, [filteredPermissions]);

  // Master Checkbox Logic
  const allFilteredSelected = useMemo(() => {
    if (filteredPermissions.length === 0) return false;
    return filteredPermissions.every(p => selectedPermissions.includes(p.name));
  }, [filteredPermissions, selectedPermissions]);

  const toggleAllVisible = (checked: boolean) => {
    const visibleNames = filteredPermissions.map(p => p.name);
    if (checked) {
      setSelectedPermissions(prev => Array.from(new Set([...prev, ...visibleNames])));
    } else {
      setSelectedPermissions(prev => prev.filter(name => !visibleNames.includes(name)));
    }
  };

  const togglePermission = (name: string) => {
    setSelectedPermissions((prev) =>
      prev.includes(name) ? prev.filter((p) => p !== name) : [...prev, name]
    );
  };

  const toggleGroup = (moduleName: string, checked: boolean) => {
    const names = groupedPermissions[moduleName].map((p) => p.name);
    setSelectedPermissions((prev) =>
      checked
        ? Array.from(new Set([...prev, ...names]))
        : prev.filter((p) => !names.includes(p))
    );
  };

  if (isLoading) {
    return (
      <Stack align="center" py={60}>
        <Loader color="#7367F0" type="dots" />
        <Text size="sm" c="dimmed">Loading assigned permissions...</Text>
      </Stack>
    );
  }

  return (
    <Box>
      <Group justify="space-between" mb="lg" className="flex-wrap gap-2 px-4 py-5 relative"
        style={{
            background: isDark 
                ? "linear-gradient(135deg, rgba(30, 41, 59, 0.7) 0%, rgba(15, 23, 42, 0.8) 100%)"
                : "#282A42",
            backdropFilter: "blur(12px)",
            borderTopRightRadius: "5px",
            borderTopLeftRadius: "5px",
            boxShadow: isDark 
                ? "0 8px 32px 0 rgba(0, 0, 0, 0.36)" 
                : "0 8px 32px 0 rgba(148, 163, 184, 0.15)",
        }}>
        <div 
            style={{
                position: 'absolute',
                top: 0,
                left: '15%',
                right: '15%',
                height: '1px',
                background: 'linear-gradient(90deg, transparent, #60a5fa, transparent)',
                opacity: isDark ? 0.5 : 0.8,
            }}
        />
        <Stack gap={2}>
          <Group gap="xs">
            <AiOutlineLock size={24} color="#7367F0" />
            <Text fw={700}
                size="xl"
                style={{
                    background: isDark 
                        ? 'linear-gradient(to right, #fff, #94a3b8)' 
                        : 'linear-gradient(to right, #ffffff, #ffffff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                }}>Role Permissions
            </Text>
          </Group>
          <Text size="sm" c="dimmed" >
            Managing access for role: <Badge variant="dot" color="blue">{role.name}</Badge>
          </Text>
        </Stack>

        <Badge color="#5F61E6" variant="filled" size="lg" radius="sm">
          {selectedPermissions.length} Permissions Active
        </Badge>
      </Group>

      {/* ===== UPDATED TOOLBAR WITH MASTER CHECKBOX ===== */}
      <Paper 
        p="sm" 
        mb="md" 
        withBorder 
        radius="md" 
        className={isDark ? "bg-[#2F3349] border-[#43496E] mx-6" : "bg-gray-50 border-gray-200 mx-6"}
      >
        <Group justify="space-between">
          <Group gap="xl">
            <Checkbox
              label={<Text fw={600} size="sm">Select All Permissions</Text>}
              checked={allFilteredSelected}
              indeterminate={selectedPermissions.length > 0 && !allFilteredSelected}
              onChange={(e) => toggleAllVisible(e.currentTarget.checked)}
              color="#7367F0"
            />
            {search && (
              <Text size="xs" c="dimmed" fs="italic">
                * Selection currently limited to search results
              </Text>
            )}
          </Group>
          
          <Group gap="sm">
            <TextInput
              placeholder="Search permissions..."
              leftSection={<AiOutlineSearch size={16} />}
              value={search}
              onChange={(e) => setSearch(e.currentTarget.value)}
              size="xs"
              w={250}
            />
            <Button
              variant="subtle"
              color="red"
              size="xs"
              onClick={() => setSelectedPermissions([])}
            >
              Clear All
            </Button>
          </Group>
        </Group>
      </Paper>

      <Divider mb="xl" />

      <ScrollArea h={450} pr="md" offsetScrollbars className="mx-6">
        <Stack gap="xl">
          {Object.entries(groupedPermissions).map(([moduleName, perms]) => {
            const allChecked = perms.every((p) => selectedPermissions.includes(p.name));

            return (
              <Box key={moduleName}>
                <Group justify="space-between" mb="xs">
                  <Text fw={700} size="xs" tt="uppercase" c={isDark ? '#fff' : '#333'} lts={1}>
                    {moduleName}
                  </Text>
                  <Checkbox
                    size="xs"
                    label="Module All"
                    checked={allChecked}
                    onChange={(e) => toggleGroup(moduleName, e.currentTarget.checked)}
                  />
                </Group>

                <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="sm">
                  {perms.map((perm) => {
                    const active = selectedPermissions.includes(perm.name);
                    return (
                      <Paper
                        key={perm.id}
                        withBorder
                        p="sm"
                        radius="md"
                        onClick={() => togglePermission(perm.name)}
                        className={`relative cursor-pointer transition ${
                          active 
                            ? (isDark ? "border-[#7367F0] bg-[#363B54]" : "border-[#7367F0] bg-[#F0EFFF]") 
                            : (isDark ? "bg-[#2F3349] border-transparent" : "bg-gray-50 border-gray-100")
                        }`}
                      >
                        {active && (
                          <div className="absolute top-2 right-2">
                             <AiOutlineCheckCircle size={16} color="#7367F0" />
                          </div>
                        )}
                        <Checkbox
                          checked={active}
                          readOnly
                          color="#7367F0"
                          label={humanize(perm.name)}
                          styles={{ label: { cursor: 'pointer', fontWeight: active ? 600 : 400 }}}
                        />
                      </Paper>
                    );
                  })}
                </SimpleGrid>
              </Box>
            );
          })}
        </Stack>
      </ScrollArea>

      <Divider my="xl" />

      <Group justify="end" className="mx-6 my-6 mb-8">
        <Button variant="outline" color="gray" onClick={onClose}>Cancel</Button>
        <Button
          bg="#5F61E6"
          loading={syncMutation.isPending}
          px={40}
          onClick={() =>
            syncMutation.mutate(
              { roleId: role.id, permissions: selectedPermissions },
              { onSuccess: onClose }
            )
          }
        >
          Update Permissions
        </Button>
      </Group>
    </Box>
  );
}