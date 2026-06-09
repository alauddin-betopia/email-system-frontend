"use client";

import React, { useState } from "react";
import { Table, Button, Group, Text, Badge, Pagination, Loader, Center, Stack, Alert } from "@mantine/core";
import { BsEye, BsArrowCounterclockwise, BsClock, BsPerson, BsTrash3 } from "react-icons/bs";
import { useGetTemplateVersions, useRestoreTemplateVersion, useDeleteTemplateVersionHistory, useDeleteTemplateVersion, TVersion } from "@/lib/api/email-template.api";
import { notifications } from "@mantine/notifications";
import { useDisclosure } from "@mantine/hooks";
import VersionDetailModal from "./VersionDetailModal";

interface Props {
  templateId: number;
  currentName: string;
  currentBody: string;
}

export default function VersionHistory({ templateId, currentName, currentBody }: Props) {
  const [page, setPage] = useState(1);
  const [selectedVersion, setSelectedVersion] = useState<TVersion | null>(null);
  const [opened, { open, close }] = useDisclosure(false);

  const { data, isLoading, isError } = useGetTemplateVersions(templateId, page);
  const restoreMutation = useRestoreTemplateVersion();
  const deleteHistoryMutation = useDeleteTemplateVersionHistory();
  const deleteVersionMutation = useDeleteTemplateVersion();

  const handleRestore = (version: TVersion) => {
    if (currentRestoredVersion?.id === version.id) {
      notifications.show({
        title: "Already current",
        message: "This version is already being used as the current template body.",
        color: "blue",
      });
      return;
    }
    const confirmed = window.confirm(
      `Restore version #${version.id} "${version.name}"?\n\nCurrent template content will be saved as a new version before restoring.`
    );
    if (!confirmed) return;
    restoreMutation.mutate(
      { templateId, versionId: version.id },
      {
        onSuccess: () => {
          notifications.show({
            title: "Restored",
            message: `Template restored to version #${version.id}`,
            color: "green",
          });
        },
      }
    );
  };

  const handleDeleteHistory = () => {
    if (total <= 1) return;
    const confirmed = window.confirm(
      `Delete all version history except the current version?\n\nThis will remove ${total - 1} old version(s) and keep the latest one.`
    );
    if (!confirmed) return;
    deleteHistoryMutation.mutate(templateId);
  };

  const handleDeleteVersion = (version: TVersion) => {
    const confirmed = window.confirm(
      `Delete version #${version.id} "${version.name}"?\n\nThis action cannot be undone.`
    );
    if (!confirmed) return;
    deleteVersionMutation.mutate(
      { templateId, versionId: version.id },
      {
        onError: () => {
          notifications.show({
            title: "Error",
            message: "Cannot delete the current version.",
            color: "red",
          });
        },
      }
    );
  };

  const handleView = (version: TVersion) => {
    setSelectedVersion(version);
    open();
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <Center py="xl">
        <Loader />
      </Center>
    );
  }

  if (isError) {
    return (
      <Alert color="red" title="Error loading versions">
        Could not load version history. Please try again.
      </Alert>
    );
  }

  const versions = data?.data ?? [];
  const total = data?.total ?? 0;
  const lastPage = data?.last_page ?? 1;
  const currentVersionId = data?.current_version_id ?? null;

  const restoredVersions = versions.filter((v) => v.restored_at);
  const currentRestoredVersion = restoredVersions.length > 0
    ? restoredVersions.reduce((a, b) => new Date(a.restored_at!) > new Date(b.restored_at!) ? a : b)
    : null;

  if (versions.length === 0) {
    return (
      <Center py="xl">
        <Stack align="center" gap="xs">
          <BsClock size={32} color="var(--mantine-color-gray-5)" />
          <Text c="dimmed" size="sm">No versions saved yet. Versions are created automatically when you save changes.</Text>
        </Stack>
      </Center>
    );
  }

  return (
    <>
      <Stack gap="sm">
        <Group justify="space-between">
          <Group gap="sm">
            <Text size="sm" c="dimmed">{total} version{total !== 1 ? "s" : ""} found</Text>
            {total > 1 && (
              <Button size="xs" variant="light" color="red" leftSection={<BsTrash3 size={11} />} onClick={handleDeleteHistory} loading={deleteHistoryMutation.isPending}>
                Delete History
              </Button>
            )}
          </Group>
          {currentRestoredVersion && (
            <Badge variant="filled" color="green" size="sm">
              Current Restored: #{currentRestoredVersion.id} — {currentRestoredVersion.name}
            </Badge>
          )}
        </Group>

        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>ID</Table.Th>
              <Table.Th>Name</Table.Th>
              <Table.Th>Note</Table.Th>
              <Table.Th>Saved At</Table.Th>
              <Table.Th>Saved By</Table.Th>
              <Table.Th w={220}>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {versions.map((v) => (
              <Table.Tr key={v.id}>
                <Table.Td>
                  <Group gap={4}>
                    <Badge variant="light" color="gray" size="sm">#{v.id}</Badge>
                    {v.restored_at && (
                      <Badge variant={v.id === currentRestoredVersion?.id ? "filled" : "light"} color="green" size="sm">
                        {v.id === currentRestoredVersion?.id
                          ? "Current"
                          : `Restored${v.restored_count > 0 ? ` (${v.restored_count})` : ""}`}
                      </Badge>
                    )}
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" lineClamp={1}>{v.name}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm" c="dimmed" lineClamp={1}>{v.note || "—"}</Text>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{formatDate(v.created_at)}</Text>
                </Table.Td>
                <Table.Td>
                  <Group gap={4}>
                    <BsPerson size={12} />
                    <Text size="sm">{v.creator?.name || "—"}</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    <Button size="xs" variant="light" color="blue" leftSection={<BsEye size={12} />} onClick={() => handleView(v)}>
                      View
                    </Button>
                    <Button size="xs" variant="light" color="yellow" leftSection={<BsArrowCounterclockwise size={12} />} onClick={() => handleRestore(v)} loading={restoreMutation.isPending} disabled={v.id === currentRestoredVersion?.id}>
                      Restore
                    </Button>
                    {v.id !== currentVersionId && (
                      <Button size="xs" variant="light" color="red" leftSection={<BsTrash3 size={11} />} onClick={() => handleDeleteVersion(v)} loading={deleteVersionMutation.isPending}>
                        Delete
                      </Button>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>

        {lastPage > 1 && (
          <Group justify="center" mt="md">
            <Pagination total={lastPage} value={page} onChange={setPage} />
          </Group>
        )}
      </Stack>

      <VersionDetailModal
        opened={opened}
        onClose={close}
        version={selectedVersion}
        currentName={currentName}
        currentBody={currentBody}
      />
    </>
  );
}
