"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Box, Paper, Text, Avatar, Group, Badge, Button, Pagination } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { AiOutlineTeam, AiOutlineArrowLeft } from "react-icons/ai";
import api from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

export default function CampaignRecipientsPage() {
  const { id } = useParams();
  const router = useRouter();
  
  // State for search and pagination
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  /* --- Fetching Data with new endpoint --- */
  const { data, isLoading } = useQuery({
    queryKey: ["campaign-recipients", id, page, debouncedSearch],
    queryFn: async () => {
      const res = await api.get(`/v1/campaign/show-campaign-recipients/${id}`, {
        params: { 
          page, 
          search: debouncedSearch 
        },
      });
      return res.data.data;
    },
    enabled: !!id,
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const columns: TableColumn<any>[] = [
    { 
      label: "Recipient", 
      accessor: "contact", 
      render: (row) => (
        <Group gap="sm">
          <Avatar color="indigo" radius="xl">
            {row.contact?.name?.charAt(0) || row.email?.charAt(0)}
          </Avatar>
          <Box>
            <Text size="sm" fw={500}>{row.contact?.name || "Unknown"}</Text>
            <Text size="xs" c="dimmed">{row.contact?.email || row.email}</Text>
          </Box>
        </Group>
      )
    },
    { 
      label: "Status", 
      accessor: "status", 
      render: (row) => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const statusColors: any = {
          sent: "green",
          failed: "red",
          pending: "blue"
        };
        return (
          <Badge variant="light" color={statusColors[row.status] || 'gray'}>
            {row.status}
          </Badge>
        );
      }
    },
    { 
      label: "Sent At", 
      accessor: "sent_at", 
      render: (row) => row.sent_at ? new Date(row.sent_at).toLocaleString() : "-" 
    },
  ];

  return (
    <Box p="md">
      <TableHeader
        label={`Recipients: ${data?.name || '...'}`}
        subtitle={`Total Recipients: ${data?.recipients?.total || 0}`}
        icon={<AiOutlineTeam size={24} />}
        searchInputProps={{
          placeholder: "Search by email or name...",
          value: searchQuery,
          onChange: (e) => {
            setSearchQuery(e.currentTarget.value);
            setPage(1); // Reset to page 1 on search
          }
        }}
        rightSection={
          <Button 
            variant="subtle" 
            color="gray" 
            leftSection={<AiOutlineArrowLeft />} 
            onClick={() => router.back()}
          >
            Back to Campaigns
          </Button>
        }
      />

      <Paper withBorder mt="md" radius="md" style={{ overflow: 'hidden' }}>
        <AUTable 
          columns={columns} 
          // Accessing the nested data array from the paginated object
          data={data?.recipients?.data || []}
          selectable={false}
          loading={isLoading} 
        />
        
        {/* Server-side Pagination Controls */}
        {data?.recipients?.last_page > 1 && (
          <Group justify="flex-end" p="md" bg="gray.0">
            <Pagination 
              total={data.recipients.last_page} 
              value={page} 
              onChange={setPage} 
              color="indigo"
              size="sm"
            />
          </Group>
        )}
      </Paper>
    </Box>
  );
}