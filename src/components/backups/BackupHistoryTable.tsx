"use client";

import { ActionIcon, Box, Flex, Group, Pagination, Paper, Text } from "@mantine/core";
import { useThemeStore } from "@/store/theme-store";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import {
    TBackup,
    useGetBackups,
    useTriggerManualBackup,
    useDeleteBackup,
    useDownloadBackup,
} from "@/lib/api/backup.api";
import { useDebouncedValue } from "@mantine/hooks";
import { notifications } from "@mantine/notifications";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineDownload, AiOutlinePlus } from "react-icons/ai";
import { BsServer } from "react-icons/bs";

export default function BackupHistoryTable() {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");
    const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

    const { data: backupData, isLoading } = useGetBackups({ page, search: debouncedSearch });
    const triggerMutation = useTriggerManualBackup();
    const deleteMutation = useDeleteBackup();
    const downloadMutation = useDownloadBackup();

    const handleTrigger = () => {
        triggerMutation.mutate(undefined, {
            onSuccess: () => {
                notifications.show({ title: "Backup Started", message: "Database backup has been queued", color: "blue" });
            },
            onError: () => {
                notifications.show({ title: "Error", message: "Failed to start backup", color: "red" });
            },
        });
    };

    const statusBadge = (status: string) => {
        const map: Record<string, string> = {
            pending: "bg-yellow-100 text-yellow-800",
            running: "bg-blue-100 text-blue-800",
            completed: "bg-green-100 text-green-800",
            failed: "bg-red-100 text-red-800",
        };
        return (
            <span className={`px-2 py-0.5 rounded text-xs font-medium ${map[status] || "bg-gray-100 text-gray-800"}`}>
                {status}
            </span>
        );
    };

    const formatSize = (bytes: number | null) => {
        if (!bytes) return "-";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + " MB";
        return (bytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";
    };

    const columns: TableColumn<TBackup>[] = [
        { label: "Name", accessor: "name", width: "250px" },
        {
            label: "Type",
            accessor: "type",
            width: "100px",
            render: (row) => (
                <Text size="sm" tt="capitalize">{row.type}</Text>
            ),
        },
        {
            label: "Status",
            accessor: "status",
            width: "100px",
            render: (row) => statusBadge(row.status),
        },
        {
            label: "Size",
            accessor: "file_size",
            width: "100px",
            render: (row) => formatSize(row.file_size),
        },
        {
            label: "Database",
            accessor: "database_name",
            width: "180px",
            render: (row) => (
                <Text size="sm">{row.database_name ?? "-"}</Text>
            ),
        },
        {
            label: "Date",
            accessor: "created_at",
            width: "160px",
            render: (row) => (
                <Text size="sm">{new Date(row.created_at).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })}</Text>
            ),
        },
        {
            label: "Actions",
            accessor: "id",
            width: "100px",
            align: "center",
            render: (row) => (
                <Group gap="xs" justify="center">
                    <ActionIcon
                        variant="light"
                        color="blue"
                        disabled={row.status !== "completed" || !row.file_path}
                        loading={downloadMutation.isPending}
                        onClick={() => downloadMutation.mutate(row.id)}
                    >
                        <AiOutlineDownload size={18} />
                    </ActionIcon>
                    <ActionIcon
                        color="red"
                        variant="light"
                        loading={deleteMutation.isPending}
                        onClick={() => {
                            if (confirm("Delete this backup forever?")) {
                                deleteMutation.mutate(row.id, {
                                    onSuccess: () => notifications.show({ title: "Deleted", message: "Backup removed", color: "green" }),
                                    onError: () => notifications.show({ title: "Error", message: "Failed to delete", color: "red" }),
                                });
                            }
                        }}
                    >
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </Group>
            ),
        },
    ];

    return (
        <Paper unstyled className={`p-5 border rounded-lg ${isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"}`}>
            <TableHeader
                label="Backup History"
                subtitle="View and manage database backups"
                icon={<BsServer size={24} />}
                searchInputProps={{
                    value: searchQuery,
                    onChange: (e) => {
                        setSearchQuery(e.currentTarget.value);
                        setPage(1);
                    },
                }}
                rightSection={
                    <Flex gap="sm" align="center">
                        <button
                            onClick={handleTrigger}
                            disabled={triggerMutation.isPending}
                            className="px-4 py-2 rounded-lg text-white text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                            style={{ backgroundColor: triggerMutation.isPending ? "#999" : "#5F61E6" }}
                        >
                            <AiOutlinePlus size={16} />
                            {triggerMutation.isPending ? "Starting..." : "Backup Now"}
                        </button>
                    </Flex>
                }
            />

            <Box mt="md">
                <AUTable loading={isLoading} columns={columns} selectable={false} data={backupData?.data ?? []} />
                {backupData && backupData.total > 0 && (
                    <Group justify="flex-end" mt="xl">
                        <Pagination
                            total={Math.ceil(backupData.total / (backupData.per_page || 10))}
                            value={page}
                            onChange={setPage}
                            color="#5F61E6"
                        />
                    </Group>
                )}
            </Box>
        </Paper>
    );
}
