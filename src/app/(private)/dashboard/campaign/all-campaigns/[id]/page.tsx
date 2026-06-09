"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Box, Paper, Text, Badge, Button, Pagination } from "@mantine/core";
import { IoSquare } from "react-icons/io5";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import {
  useCampaignRecipients,
} from "@/lib/api/campaign.api";
import { TRecipient } from "@/types/campaign";

export default function RecipientDetailsPage() {
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");

  const params = useParams();
  const campaignId = params?.id as string;

  const { data: recipients = [], isLoading } =
    useCampaignRecipients(campaignId);

  /* ================= SEARCH FILTER ================= */
  const filteredRecipients = useMemo(() => {
    if (!searchQuery) return recipients;

    return recipients.filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [recipients, searchQuery]);

  /* ================= TABLE COLUMNS ================= */
  const columns: TableColumn<TRecipient>[] = [
    { label: "#", accessor: "id", width: "50px" },
    { label: "NAME", accessor: "name" },
    { label: "EMAIL", accessor: "email" },
    { label: "PHONE", accessor: "phone" },
    { label: "Created AT", accessor: "created_at" },
    {
      label: "STATUS",
      accessor: "status",
      render: (row) => {
        const color =
          row.status === "Sent"
            ? "lime"
            : row.status === "Pending"
            ? "yellow"
            : "red";

        return (
          <Badge
            color={color}
            variant="filled"
            radius="sm"
            px="md"
            py={6}
          >
            {row.status}
          </Badge>
        );
      },
    },
  ];

  return (
    <Paper shadow="md" radius="lg" p="xl" withBorder className="bg-white mt-5">
      <TableHeader
        label="Campaign Recipients"
        icon={<IoSquare size={24} color="#7b89ff" />}
        searchInputProps={{
          value: searchQuery,
          onChange: (e) => {
            setSearchQuery(e.currentTarget.value);
            setPage(1);
          },
          placeholder: "Search by name...",
        }}
        rightSection={
          <Button
            component={Link}
            href="/dashboard/campaign/all-campaigns"
            bg="#5F61E6"
          >
            Back to List
          </Button>
        }
      />

      <Box mt="md">
        <AUTable
          columns={columns}
          data={filteredRecipients}   
          loading={isLoading}
          selectable={false}
        />

        <div className="flex justify-between items-center mt-6">
          <Text size="sm" c="dimmed">
            Showing {filteredRecipients.length} of {recipients.length} entries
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