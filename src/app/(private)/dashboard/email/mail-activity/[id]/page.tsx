"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { Box, Paper, Text, Badge, Button, Pagination } from "@mantine/core";
import Link from "next/link";
import { useState } from "react";
import { IoSquare } from "react-icons/io5";

/* ===================== TYPES ===================== */
type TMailActivity = {
    id: number;
    contactName: string;
    email: string;
    phone: string;
    status: "Unread" | "Read";
    deliveredAt: string;
};

/* ===================== DEMO DATA  ===================== */
const ACTIVITY_DATA: TMailActivity[] = [
    { 
        id: 1, 
        contactName: "farhana", 
        email: "farhana@gmail.com", 
        phone: "", 
        status: "Unread", 
        deliveredAt: "2026-02-15 12:38 PM" 
    },
    { 
        id: 2, 
        contactName: "sharna", 
        email: "sharna@gmail.com", 
        phone: "", 
        status: "Unread", 
        deliveredAt: "2026-02-15 12:37 PM" 
    },
];

export default function RecipientDetailsPage() {
    const [page, setPage] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");

    /* ===================== COLUMNS UPDATED FOR MAIL ACTIVITY ===================== */
    const columns: TableColumn<TMailActivity>[] = [
        { label: "CONTACT NAME", accessor: "contactName", width: "250px" },
        { label: "EMAIL", accessor: "email", width: "300px" },
        { label: "PHONE", accessor: "phone", width: "150px" },
        { 
            label: "STATUS", 
            accessor: "status", 
            width: "120px",
            render: (row) => (
                <Badge 
                    color="#1a1c2e" 
                    variant="filled" 
                    radius="sm"
                    styles={{
                        root: { textTransform: 'capitalize', padding: '15px' }
                    }}
                >
                    {row.status}
                </Badge>
            )
        },
        { label: "DELIVERED AT", accessor: "deliveredAt", width: "200px" },
    ];

    return (
        <Paper shadow="md" radius="lg" p="xl" withBorder className="bg-white mt-5">
            <TableHeader
                label="Mail Activity"
                icon={<IoSquare size={24} color="#7b89ff" />}
                searchInputProps={{
                    value: searchQuery,
                    onChange: (e) => { setSearchQuery(e.currentTarget.value); setPage(1); },
                    placeholder: "Search...",
                }}
                rightSection={
                    <Button
                        component={Link}
                        href="/dashboard/email/email-list"
                        bg="#5F61E6"
                    >
                        Back to List
                    </Button>
                }
            />

            <Box mt="md">
                <AUTable 
                    columns={columns} 
                    data={ACTIVITY_DATA} 
                    loading={false} 
                    selectable={false} 
                />

                <div className="flex justify-between items-center mt-6">
                    <Text size="sm" color="dimmed">
                        Showing 1 to {ACTIVITY_DATA.length} of {ACTIVITY_DATA.length} entries
                    </Text>
                    <Pagination 
                        total={1} 
                        value={page} 
                        onChange={setPage} 
                        color="#5F61E6" 
                    />
                </div>
            </Box>
        </Paper>
    );
}