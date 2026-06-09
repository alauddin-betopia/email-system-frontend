"use client";

import { Modal, Stack, Group, Text, Badge, Divider, Box, ScrollArea } from "@mantine/core";
import { BsClock, BsPerson } from "react-icons/bs";
import { TVersion } from "@/lib/api/email-template.api";

interface Props {
  opened: boolean;
  onClose: () => void;
  version: TVersion | null;
  currentName?: string;
  currentBody?: string;
}

export default function VersionDetailModal({ opened, onClose, version, currentName, currentBody }: Props) {
  if (!version) return null;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Text fw={700}>Version #{version.id} Details</Text>}
      size="xl"
    >
      <Stack gap="md">
        <Group gap="xs">
          <BsClock size={14} />
          <Text size="sm" c="dimmed">{formatDate(version.created_at)}</Text>
          {version.creator && (
            <>
              <BsPerson size={14} />
              <Text size="sm" c="dimmed">{version.creator.name}</Text>
            </>
          )}
          {version.note && (
            <Badge variant="light" color="gray" size="sm">{version.note}</Badge>
          )}
        </Group>

        <Divider label="Version Content" labelPosition="center" />

        <Text fw={600} size="sm">Name</Text>
        <Text size="sm">{version.name}</Text>

        <Text fw={600} size="sm">Body</Text>
        <ScrollArea h={300}>
          <Box
            p="sm"
            style={{ border: "1px solid var(--mantine-color-gray-3)", borderRadius: 4, backgroundColor: "var(--mantine-color-gray-0)" }}
          >
            <div dangerouslySetInnerHTML={{ __html: version.body }} />
          </Box>
        </ScrollArea>

        {currentName !== undefined && currentBody !== undefined && (
          <>
            <Divider label="Diff (current vs version)" labelPosition="center" />

            <Group grow>
              <Box>
                <Text fw={600} size="sm" mb={4}>Current Name</Text>
                <Text size="sm">{currentName}</Text>
                <Text fw={600} size="sm" mt="sm" mb={4}>Current Body</Text>
                <ScrollArea h={200}>
                  <Box
                    p="sm"
                    style={{ border: "1px solid var(--mantine-color-gray-3)", borderRadius: 4, backgroundColor: "var(--mantine-color-gray-0)" }}
                  >
                    <div dangerouslySetInnerHTML={{ __html: currentBody }} />
                  </Box>
                </ScrollArea>
              </Box>
              <Box>
                <Text fw={600} size="sm" mb={4}>Version Name</Text>
                <Text size="sm">{version.name}</Text>
                <Text fw={600} size="sm" mt="sm" mb={4}>Version Body</Text>
                <ScrollArea h={200}>
                  <Box
                    p="sm"
                    style={{ border: "1px solid var(--mantine-color-gray-3)", borderRadius: 4, backgroundColor: "var(--mantine-color-gray-0)" }}
                  >
                    <div dangerouslySetInnerHTML={{ __html: version.body }} />
                  </Box>
                </ScrollArea>
              </Box>
            </Group>
          </>
        )}
      </Stack>
    </Modal>
  );
}
