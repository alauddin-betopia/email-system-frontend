"use client";

import { Box, Paper, Text, Tooltip, Badge } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { useState } from "react";
import { BsClipboardData, BsEye } from "react-icons/bs";
import { useRBAC } from "@/hooks/useRBAC";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import TablePagination from "@/components/ui/table/table-pagination";
import { useGetActivityLogs, TActivityLog } from "@/lib/api/activity-log.api";
import { useGetUserList } from "@/lib/api/user.api";
import { useGetCompanyList } from "@/lib/api/company.api";
import { useGetSMTPList } from "@/lib/api/smtp.api";
import { useGetEmailTemplates } from "@/lib/api/email-template.api";
import { useThemeStore } from "@/store/theme-store";
import ActivityLogDetailModal from "@/components/activity-logs/ActivityLogDetailModal";

export default function ActivityLogsPage() {
  const { hasRole, hasPermissions } = useRBAC();
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  const canView = hasRole(["Super Admin"]) || hasPermissions(["activity-log-view"]);

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  const [selectedLog, setSelectedLog] = useState<TActivityLog | null>(null);

  const { data: logsData, isLoading } = useGetActivityLogs({
    page,
    perPage,
    search: debouncedSearch || undefined,
  });

  const { data: usersData } = useGetUserList();
  const { data: companiesData } = useGetCompanyList({ page: 1, per_page: 1000 });
  const { data: smtpData } = useGetSMTPList({ page: 1 });
  const { data: templatesData } = useGetEmailTemplates({ page: 1, per_page: 1000 });

  const logs = logsData?.data ?? [];
  const total = logsData?.total ?? 0;

  const userMap = new Map<number, string>(
    (usersData?.data ?? []).map((u: { id: number; name: string }) => [u.id, u.name])
  );
  const companyMap = new Map<number, string>(
    (companiesData?.data ?? []).map((c: { id: number; company_name: string }) => [c.id, c.company_name])
  );
  const smtpMap = new Map<number, string>(
    (smtpData?.data ?? []).map((s: { id: number; mail_from_name: string }) => [s.id, s.mail_from_name])
  );
  const templateMap = new Map<number, string>(
    (templatesData?.data ?? []).map((t: { id: number; name: string }) => [t.id, t.name])
  );

  const eventBadge = (value: string | null) => {
    const colors: Record<string, string> = {
      created: "green",
      updated: "blue",
      deleted: "red",
      restored: "yellow",
      login: "teal",
      logout: "gray",
    };
    const label = value || "—";
    return (
      <Badge color={value ? colors[value] || "gray" : "gray"} variant="light" size="sm" tt="capitalize">
        {label}
      </Badge>
    );
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const columns: TableColumn<TActivityLog>[] = [
    {
      label: "Event",
      accessor: "event",
      width: "110px",
      render: (row) => eventBadge(row.event),
    },
    {
      label: "Description",
      accessor: "description",
      width: "300px",
      render: (row) => (
        <Tooltip label={row.description} openDelay={500}>
          <Text size="sm" lineClamp={2} style={{ wordBreak: "break-word" }}>
            {row.description}
          </Text>
        </Tooltip>
      ),
    },
    {
      label: "Type",
      accessor: "subject_type",
      width: "160px",
      render: (row) => {
        const short = row.subject_type?.split("\\").pop() || "-";
        return <Text size="sm">{short}</Text>;
      },
    },
    {
      label: "User",
      accessor: "user",
      width: "140px",
      render: (row) => <Text size="sm">{row.user || "System"}</Text>,
    },
    {
      label: "Log Name",
      accessor: "log_name",
      width: "120px",
      render: (row) => <Text size="sm" tt="capitalize">{row.log_name}</Text>,
    },
    {
      label: "Date",
      accessor: "created_at",
      width: "170px",
      render: (row) => <Text size="sm">{formatDate(row.created_at)}</Text>,
    },
    {
      label: "",
      accessor: "id",
      width: "60px",
      align: "center",
      render: (row) => (
        <Text
          size="sm"
          c="blue"
          style={{ cursor: "pointer" }}
          onClick={() => setSelectedLog(row)}
        >
          <BsEye size={16} />
        </Text>
      ),
    },
  ];

  if (!canView) {
    return (
      <Paper p="xl" withBorder mt="md" ta="center">
        <Text c="dimmed">You do not have permission to view activity logs.</Text>
      </Paper>
    );
  }

  return (
    <>
      <Paper
        unstyled
        className={`p-5 border rounded-lg ${isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"}`}
      >
        <TableHeader
          label="Activity Logs"
          subtitle="Audit trail of all system activities"
          icon={<BsClipboardData size={24} />}
          searchInputProps={{
            value: searchQuery,
            onChange: (e) => {
              setSearchQuery(e.currentTarget.value);
              setPage(1);
            },
          }}
        />

        <Box mt="md">
          <AUTable
            columns={columns}
            data={logs}
            loading={isLoading}
            selectable={false}
          />
        </Box>

        {total > 0 && (
          <TablePagination
            total={total}
            page={page}
            perPage={perPage}
            onPageChange={setPage}
            onPerPageChange={(v) => { setPerPage(v); setPage(1); }}
          />
        )}
      </Paper>

      <ActivityLogDetailModal
        opened={!!selectedLog}
        onClose={() => setSelectedLog(null)}
        log={selectedLog}
        userMap={userMap}
        companyMap={companyMap}
        smtpMap={smtpMap}
        templateMap={templateMap}
      />
    </>
  );
}
