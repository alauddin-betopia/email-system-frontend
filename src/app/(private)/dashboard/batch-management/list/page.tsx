"use client";

import React, { useEffect, useState } from "react";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { Button, Paper, Stack } from "@mantine/core";
import { useDebouncedState } from "@mantine/hooks";
import dayjs from "dayjs";
import Link from "next/link";
import BatchImportButton from "../BatchImportButton";
import { useRBAC } from "@/hooks/useRBAC";

// Import from the new API file
import { useGetBatchList, TBatch } from "@/lib/api/batch.api"; 
import { FaFileImport } from "react-icons/fa6";

export default function BatchList() {
    const { hasRole, user } = useRBAC(); 
    const isSuperAdmin = hasRole(["Super Admin"]);

    const [sortBy, setSortBy] = useState("created_at");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
    const [query, setQuery] = useDebouncedState("", 500);
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);

    const { data: listData, isLoading, refetch } = useGetBatchList({
        page,
        per_page: perPage,
        search: query,
        sort_by: sortBy,
        sort_direction: sortDirection,
        created_by: !isSuperAdmin ? user?.id : undefined,
    });

    const total = listData?.total ?? 0;

    const definedColumns: TableColumn<TBatch>[] = [
        {
            sortable: true,
            label: "Batch Code",
            accessor: "code",
            width: "180px",
            render: (data) => <Link href={`/dashboard/batch-management/details/${data.id}`}>{data.code}</Link>
        },
        { label: "File Name", accessor: "file_name" },
        {
            sortable: true,
            label: "Import Date",
            accessor: "created_at",
            render: (data) => <span>{dayjs(data.created_at).format("DD MMM YYYY h:mm A")}</span>,
        },
        {
            label: "Actions",
            accessor: "id",
            width: "150px",
            render: (data) => (
                <Link href={`/dashboard/batch-management/details/${data.id}`} passHref>
                    <Button variant="outline" size="xs">View Details</Button>
                </Link>
            ),
        },
    ];

    useEffect(() => { setPage(1); }, [perPage, query]);

    return (
        <Stack gap="md" mt={20}>
            <Paper p="md" radius="md" withBorder className="bg-white shadow-sm">
                <TableHeader
                    label="Contact Batch Import List"
                    icon={<FaFileImport size={24} />}
                    leftSection={<span className="text-sm font-medium">Total Batches: {total}</span>}
                    rightSection={<BatchImportButton onSuccess={refetch} />}
                    searchInputProps={{
                        w: 250,
                        placeholder: "Search by code...",
                        onChange: (v) => { setPage(1); setQuery(v.target.value); },
                    }}
                />
                
                <AUTable
                    selectable={false} 
                    loading={isLoading}
                    data={listData?.data ?? []}
                    columns={definedColumns}
                    sortBy={sortBy}
                    sortOrder={sortDirection}
                    onSort={(_sortBy, _sortOrder) => {
                        setSortBy(_sortBy);
                        setSortDirection(_sortOrder);
                    }}
                    pagination={{
                        onPageChange: setPage,
                        page,
                        total,
                        onPerPageChange: setPerPage,
                        perPage,
                    }}
                />
            </Paper>
        </Stack>
    );
}