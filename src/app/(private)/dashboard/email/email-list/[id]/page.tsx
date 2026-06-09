"use client";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import {
  Box, Paper, Text, Badge, Button, Pagination, Group,
  SimpleGrid, Card, Stack, Avatar, Loader
} from "@mantine/core";
import {
  IoSquare, IoMailOutline, IoCheckmarkDoneOutline, IoTimeOutline,
} from "react-icons/io5";
import Link from "next/link";
import { useState, useMemo } from "react";
import { useParams } from "next/navigation";
import { useShowEmailRecipients } from "@/lib/api/email.api";
import { useEmailSummary } from "@/lib/api/ai.api";
import AIEmailSummaryPanel from "@/components/email/AIEmailSummaryPanel";
import dayjs from "dayjs";

export default function RecipientDetailsPage() {
  /* ===================== STATE ===================== */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const params = useParams();
  const emailId = params?.id as string;

  const { data: apiResponse, isLoading } = useShowEmailRecipients(emailId, page);

  /* ===================== AI HOOKS ===================== */
  const emailSummary = useEmailSummary();

  const handleSummarize = () => {
    if (!apiResponse?.body) return;
    emailSummary.mutate(
      { body: apiResponse.body, email_id: Number(emailId) },
    );
  };

  /* ===================== DERIVED ===================== */
  const originalBody = apiResponse?.body || "";
  const summaryResult = emailSummary.data?.summary ?? null;
  const summaryError = emailSummary.error
    ? (emailSummary.error as any)?.response?.data?.message || (emailSummary.error as any)?.message
    : null;

  /* ===================== DATA PROCESSING ===================== */
  const processedData = useMemo(() => {
    if (!apiResponse?.recipients?.data) return [];
    const items = apiResponse.recipients.data.map((item: any) => ({
      id: item.id,
      email: item.email,
      status: item.status,
      sent_at: item.sent_at ? dayjs(item.sent_at).format("DD MMM YYYY, hh:mm A") : "Pending",
      name: item.contact?.name || "Unknown",
      phone: item.contact?.phone_number || "N/A",
      photo: item.contact?.photo,
      events: item.email_event_types || [],
    }));
    if (!searchQuery) return items;
    return items.filter(
      (item: any) =>
        item.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [apiResponse, searchQuery]);

  const stats = apiResponse?.email_stats || {};

  /* ===================== TABLE COLUMNS ===================== */
  const columns: TableColumn<any>[] = [
    {
      label: "CONTACT",
      accessor: "name",
      render: (row) => (
        <Group gap="sm">
          <Avatar src={row.photo} radius="xl" size="sm" color="blue">
            {row.name.charAt(0)}
          </Avatar>
          <Stack gap={0}>
            <Text size="sm" fw={500}>{row.name}</Text>
            <Text size="xs" c="dimmed">{row.phone}</Text>
          </Stack>
        </Group>
      ),
    },
    { label: "EMAIL", accessor: "email" },
    {
      label: "SENT AT",
      accessor: "sent_at",
      render: (row) => <Text size="sm">{row.sent_at}</Text>,
    },
    {
      label: "STATUS",
      accessor: "status",
      render: (row) => {
        const statusMap: Record<string, string> = {
          sent: "lime",
          pending: "yellow",
          failed: "red",
          delivered: "blue",
        };
        return (
          <Badge
            color={statusMap[row.status.toLowerCase()] || "gray"}
            variant="light"
            radius="sm"
            tt="uppercase"
          >
            {row.status}
          </Badge>
        );
      },
    },
  ];

  return (
    <Stack gap="md" mt="md">
      {/* STATS SECTION */}
      <SimpleGrid cols={{ base: 1, sm: 4 }} spacing="md">
        <StatsCard label="Total Sent" value={stats.Send || 0} icon={<IoMailOutline size={20} />} color="blue" />
        <StatsCard label="Delivered" value={stats.Delivery || 0} icon={<IoCheckmarkDoneOutline size={20} />} color="teal" />
        <StatsCard label="Opened" value={stats.Open || 0} icon={<IoTimeOutline size={20} />} color="grape" />
        <StatsCard label="Total Recipients" value={apiResponse?.total_recipients || 0} icon={<IoTimeOutline size={20} />} color="grape" />
      </SimpleGrid>

      {/* AI Summary */}
      <AIEmailSummaryPanel
        body={originalBody}
        emailId={emailId ? Number(emailId) : null}
        summary={summaryResult}
        isLoading={emailSummary.isPending}
        onSummarize={handleSummarize}
        error={summaryError}
      />

      {/* Email Body */}
      {originalBody && (
        <Paper withBorder p="md" radius="sm" bg="gray.0" style={{ maxHeight: 400, overflowY: "auto" }}>
          <div
            className="prose prose-sm max-w-none text-gray-800"
            dangerouslySetInnerHTML={{ __html: originalBody }}
          />
        </Paper>
      )}

      {/* Recipients Table */}
      <Paper shadow="xs" radius="lg" p="xl" withBorder className="bg-white">
        <TableHeader
          label={`Recipients: ${apiResponse?.subject || "..."}`}
          icon={<IoSquare size={24} color="#7b89ff" />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) => {
              setSearchQuery(e.currentTarget.value);
              setPage(1);
            },
            placeholder: "Search name or email...",
          }}
          rightSection={
            <Button component={Link} href="/dashboard/email/email-list" variant="outline" color="gray">
              Back to List
            </Button>
          }
        />

        <Box mt="md">
          <AUTable columns={columns} data={processedData} loading={isLoading} selectable={false} />

          <Group justify="space-between" mt="xl">
            <Text size="sm" color="dimmed">
              Showing {processedData.length} entries of {apiResponse?.recipients?.total || 0}
            </Text>
            <Pagination
              total={apiResponse?.recipients?.last_page || 1}
              value={page}
              onChange={setPage}
              color="#5F61E6"
            />
          </Group>
        </Box>
      </Paper>

    </Stack>
  );
}

function StatsCard({ label, value, icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <Card withBorder radius="md" p="md">
      <Group justify="space-between">
        <Stack gap={0}>
          <Text size="xs" c="dimmed" fw={700} tt="uppercase">
            {label}
          </Text>
          <Text fw={700} size="xl">{value}</Text>
        </Stack>
        <Box
          style={(theme) => ({
            backgroundColor: (theme.colors as any)[color][0],
            color: (theme.colors as any)[color][6],
            padding: "10px",
            borderRadius: "8px",
            display: "flex",
          })}
        >
          {icon}
        </Box>
      </Group>
    </Card>
  );
}
