"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useGetEmailTemplates, useEmailDeleteMutation, TEmailTemplate } from "@/lib/api/email-template.api";
import { useThemeStore } from "@/store/theme-store";
import { ActionIcon, Box, Button, Modal, Paper, Pagination, Group, Text, Flex, Badge } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AiOutlineDelete, AiOutlineEdit, AiOutlinePlus, AiOutlineMail } from "react-icons/ai";

export default function EmailTemplateListPage() {
    const router = useRouter();
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [debouncedSearch] = useDebouncedValue(search, 400);
    const [deleteTarget, setDeleteTarget] = useState<TEmailTemplate | null>(null);

    const { data, isLoading } = useGetEmailTemplates({ page, search: debouncedSearch });
    const deleteMutation = useEmailDeleteMutation();

    const columns: TableColumn<TEmailTemplate>[] = [
        { label: "Code", accessor: "code", width: "180px" },
        { label: "Template Name", accessor: "name", width: "250px" },
        { 
            label: "Body Preview", 
            accessor: "body", 
            render: (row) => {
                const text = row.body.replace(/<[^>]*>/g, '');
                const decoded = text.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
                return <Text size="xs" truncate="end" w={300}>{decoded}</Text>;
            } 
        },
        // { 
        //     label: "Default Header", 
        //     accessor: "email_default_header_status", 
        //     width: "200px", 
        //     align: "center",
        //     render: (row) => (
        //         <Badge 
        //         variant="light" 
        //         color={row.email_default_header_status ? "blue" : "gray"} 
        //         radius="sm"
        //         >
        //         {row.email_default_header_status ? "Enabled" : "Disabled"}
        //         </Badge>
        //     ) 
        //     },
        //     { 
        //     label: "Default Footer", 
        //     accessor: "email_default_footer_status", 
        //     width: "200px", 
        //     align: "center",
        //     render: (row) => (
        //         <Badge 
        //         variant="light" 
        //         color={row.email_default_footer_status ? "blue" : "gray"} 
        //         radius="sm"
        //         >
        //         {row.email_default_footer_status ? "Enabled" : "Disabled"}
        //         </Badge>
        //     ) 
        // },
        {
            label: "Actions",
            accessor: "id",
            width: "120px",
            align: "center",
            render: (row) => (
                <Group gap="xs" justify="center">
                    <ActionIcon variant="light" color="indigo" onClick={() => router.push(`/dashboard/templates/template-list/edit/${row.id}`)}>
                        <AiOutlineEdit size={18} />
                    </ActionIcon>
                    <ActionIcon color="red" variant="light" onClick={() => setDeleteTarget(row)}>
                        <AiOutlineDelete size={18} />
                    </ActionIcon>
                </Group>
            ),
        },
    ];

    return (
        <Paper unstyled className={`p-6 mt-5 border rounded-lg shadow-md ${isDark ? "border-[var(--border)] bg-[var(--card)]" : "bg-white border-gray-100"}`}>
            <TableHeader
                label="Email Templates"
                icon={<AiOutlineMail size={24} />}
                searchInputProps={{
                    value: search,
                    onChange: (e) => setSearch(e.target.value),
                    placeholder: "Search templates...",
                }}
                rightSection={<Button onClick={() => router.push("/dashboard/templates/template-list/create")} leftSection={<AiOutlinePlus />} bg="#5F61E6">Create Template</Button>}
            />

            <Box mt="md">
                <AUTable loading={isLoading} selectable={false} columns={columns} data={data?.data ?? []} />
                {data && Math.ceil(data.total / 10) > 1 && (
                    <Group justify="flex-end" mt="xl">
                        <Pagination total={Math.ceil(data.total / 10)} value={page} onChange={setPage} color="#5F61E6" />
                    </Group>
                )}
            </Box>

            <Modal opened={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Template" centered>
                <Text size="sm">Delete <b>{deleteTarget?.name}</b>?</Text>
                <Flex justify="end" mt="xl" gap="md">
                    <Button variant="outline" onClick={() => setDeleteTarget(null)}>Cancel</Button>
                    <Button color="red" loading={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget!.id, { onSuccess: () => setDeleteTarget(null) })}>Confirm</Button>
                </Flex>
            </Modal>
        </Paper>
    );
}