// ===========================================================

"use client";
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import {
  Badge,
  Divider,
  Group,
  Paper,
  Text,
  Grid,
  Button,
  ActionIcon,
  TextInput,
  Select,
  LoadingOverlay,
  Alert,
  Stack,
} from "@mantine/core";
import { useDebouncedState, useDisclosure } from "@mantine/hooks";
import { useParams } from "next/navigation";
import React, { useState } from "react";
import { useGetBatchDetails } from "@/lib/api/batch.api";
import {
  useMigrateBatchRecords,
  useMigrateAllBatchRecords,
} from "@/lib/api/batchmigrate.api";
import { BatchRecordDetail } from "@/types/batch";
import { useQueryClient } from "@tanstack/react-query";
import {
  IconPencil,
  IconCheck,
  IconX,
  IconRocket,
  IconSearch,
  IconInfoCircle,
} from "@tabler/icons-react";
import BatchDetailEditModal from "../BatchDetailEditModal";
import { showNotification } from "@mantine/notifications";
import Link from "next/link";
import { AxiosError } from "axios";
import { HiOutlineClipboardDocumentList } from "react-icons/hi2";

export default function BatchDetails() {
  const params = useParams();
  const queryClient = useQueryClient();
  const batchImportId = params.id as string;

  // Pagination & Filter States
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const [search, setSearch] = useDebouncedState("", 300);
  const [uploadStatusFilter, setUploadStatusFilter] = useState("");
  const [duplicateStatusFilter, setDuplicateStatusFilter] = useState("");

  // Modal & Selection States
  const [opened, { open, close }] = useDisclosure(false);
  const [selectedRecord, setSelectedRecord] =
    useState<BatchRecordDetail | null>(null);
  const [selectedRecordIds, setSelectedRecordIds] = useState<number[]>([]);

  // Global Selection State
  const [isSelectAllPages, setIsSelectAllPages] = useState(false);

  // Data Fetching
  const {
    data: detailData,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetBatchDetails({
    batchImportId,
    page,
    per_page: perPage,
    search,
    upload_status_filter: uploadStatusFilter,
    duplicate_status_filter: duplicateStatusFilter,
  });

  // Migration Hooks
  const migrateSpecificMutation = useMigrateBatchRecords();
  const migrateAllMutation = useMigrateAllBatchRecords();

  const batch = detailData?.batch;
  const details = detailData?.details;
  const totalRecords = details?.total || 0;
  const currentPageCount = details?.data?.length || 0;

  // --- Core Logic Handlers ---

  const handleEditClick = (record: BatchRecordDetail) => {
    setSelectedRecord(record);
    open();
  };

  const handleModalClose = () => {
    setSelectedRecord(null);
    close();
  };

  const handleMigrateClick = () => {
    // Only use batch_import_id if "Select All" is explicitly toggled
    if (isSelectAllPages) {
      migrateAllMutation.mutate(
        {
          batch_import_id: batchImportId,
        },
        {
          onSuccess: () => handleSuccess(totalRecords),
          onError: (error: unknown) => handleError(error),
        },
      );
    } else {
      if (selectedRecordIds.length === 0) return;

      migrateSpecificMutation.mutate(
        {
          batch_import_detail_ids: selectedRecordIds,
        },
        {
          onSuccess: () => handleSuccess(selectedRecordIds.length),
          onError: (error: unknown) => handleError(error),
        },
      );
    }
  };

  const handleSuccess = (count: number) => {
    showNotification({
      title: "Migration Started",
      message: `${count} records submitted for migration.`,
      color: "teal",
      icon: <IconCheck size={18} />,
    });
    setSelectedRecordIds([]);
    setIsSelectAllPages(false);
    queryClient.invalidateQueries({
      queryKey: ["batch-detail", batchImportId],
    });
    setTimeout(() => refetch(), 3000);
  };

  const handleError = (error: unknown) => {
    const err = error as AxiosError<{ message?: string }>;
    showNotification({
      title: "Migration Failed",
      message:
        err?.response?.data?.message || err?.message || "An error occurred.",
      color: "red",
      icon: <IconX size={18} />,
    });
  };

  const handleFilterReset = () => {
    setSearchQuery("");
    setSearch("");
    setUploadStatusFilter("");
    setDuplicateStatusFilter("");
    setPage(1);
    setIsSelectAllPages(false);
    setSelectedRecordIds([]);
  };

  // --- UI Helpers ---

  const getStatusBadge = (status: string | null) => {
    const mapping: Record<string, { color: string; label: string }> = {
      migrated: { color: "green", label: "Migrated" },
      false: { color: "blue", label: "Not Duplicate" },
      failed: { color: "red", label: "Error" },
      true: { color: "orange", label: "Duplicate" },
      pending: { color: "gray", label: "Pending" },
    };
    const config = mapping[status || "pending"] || mapping["pending"];
    return <Badge color={config.color}>{config.label}</Badge>;
  };

  const definedColumns: TableColumn<BatchRecordDetail>[] = [
    {
      label: "Full Name",
      accessor: "name",
      render: (data) => <span>{data.name}</span>,
    },
    { label: "Email", accessor: "email" },
    { label: "Phone", accessor: "phone_number", width: "150px" },
    {
      label: "Upload Status",
      accessor: "upload_status",
      render: (data) => getStatusBadge(data.upload_status),
    },
    // {
    //     label: "Validation Errors / Reason",
    //     accessor: "validation_errors",
    //     wrapText: true,
    //     render: (data) => {
    //         if (data.validation_errors) {
    //             try {
    //                 const errors = JSON.parse(data.validation_errors);
    //                 if (errors.duplicate_reason) {
    //                     return (
    //                         <Box>
    //                             <Text size="sm" color="red">DUPLICATE REASON:</Text>
    //                             <Text size="sm">{errors.duplicate_reason}</Text>
    //                             {errors.existing_voter_id && <Text size="xs" color="dimmed">Existing Voter ID: {errors.existing_voter_id}</Text>}
    //                         </Box>
    //                     );
    //                 }
    //                 return <Code block>{JSON.stringify(errors, null, 2)}</Code>;
    //             } catch (_e) {
    //                 return <Text size="xs" color="red">Parsing Error: {data.validation_errors}</Text>;
    //             }
    //         }
    //         return <Text color="dimmed">N/A</Text>;
    //     }
    // },
    // {
    //     label: "Duplicate Check",
    //     accessor: "duplicate_status",
    //     render: (data) => getStatusBadge(data.duplicate_status)
    // },
    {
      label: "Actions",
      accessor: "id",
      width: "80px",
      render: (data) => (
        <ActionIcon
          variant="light"
          color="blue"
          onClick={() => handleEditClick(data)}
        >
          <IconPencil size={16} />
        </ActionIcon>
      ),
    },
  ];

  if (isLoading && !detailData)
    return <Text p="xl">Loading Batch Details...</Text>;
  if (isError || !detailData)
    return <Alert color="red">Failed to load data.</Alert>;

  const isAnyMigrating =
    migrateSpecificMutation.isPending || migrateAllMutation.isPending;

  return (
    <Stack gap="md" mt={20}>
      <Paper p="md" radius="md" withBorder className={"bg-white shadow-sm"}>
        <LoadingOverlay
          visible={isFetching}
          zIndex={10}
          overlayProps={{ blur: 1 }}
        />

        <TableHeader
          label={`Batch Details: ${batch?.code}`}
          icon={<HiOutlineClipboardDocumentList size={24} />}
          rightSection={
            <Group>
              <Button
                leftSection={<IconRocket size={18} />}
                color="green"
                onClick={handleMigrateClick}
                loading={isAnyMigrating}
                disabled={
                  (selectedRecordIds.length === 0 && !isSelectAllPages) ||
                  isAnyMigrating
                }
              >
                Migrate (
                {isSelectAllPages ? totalRecords : selectedRecordIds.length})
              </Button>
              <Link href="/dashboard/batch-management/list" passHref>
                <Button variant="outline">Back to Batch List</Button>
              </Link>
            </Group>
          }
        />

        {/* --- Filters --- */}
        <Paper withBorder p="md" mb="md" radius="md">
          <Grid align="flex-end">
            <Grid.Col span={{ base: 12, md: 4 }}>
              <TextInput
                label="Search"
                placeholder="Search..."
                leftSection={<IconSearch size={16} />}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.currentTarget.value);
                  setSearch(e.currentTarget.value);
                  setPage(1);
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 3 }}>
              <Select
                label="Upload Status"
                data={[
                  { value: "", label: "All Statuses" },
                  { value: "migrated", label: "Migrated" },
                  { value: "failed", label: "Failed" },
                  { value: "pending", label: "Pending" },
                ]}
                value={uploadStatusFilter}
                onChange={(val) => {
                  setUploadStatusFilter(val || "");
                  setPage(1);
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 3 }}>
              <Select
                label="Duplicate Check"
                data={[
                  { value: "", label: "All Checks" },
                  { value: "true", label: "Duplicate" },
                  { value: "false", label: "Not Duplicate" },
                ]}
                value={duplicateStatusFilter}
                onChange={(val) => {
                  setDuplicateStatusFilter(val || "");
                  setPage(1);
                }}
              />
            </Grid.Col>
            <Grid.Col span={{ base: 12, md: 2 }}>
              <Button
                variant="default"
                fullWidth
                color="gray"
                onClick={handleFilterReset}
                disabled={
                  !searchQuery && !uploadStatusFilter && !duplicateStatusFilter
                }
              >
                Clear Filters
              </Button>
            </Grid.Col>
          </Grid>
        </Paper>

        {/* --- Global Selection Banner --- */}
        {selectedRecordIds.length === currentPageCount &&
          totalRecords > currentPageCount && (
            <Paper
              withBorder
              p="xs"
              mb="md"
              bg="blue.0"
              style={{ borderColor: "var(--mantine-color-blue-3)" }}
            >
              <Group justify="center" gap="xs">
                <IconInfoCircle size={18} color="var(--mantine-color-blue-6)" />
                <Text size="sm">
                  {isSelectAllPages
                    ? `All ${totalRecords} records in this batch are selected.`
                    : `All ${selectedRecordIds.length} records on this page are selected.`}
                </Text>
                <Button
                  variant="subtle"
                  size="compact-xs"
                  onClick={() => setIsSelectAllPages(!isSelectAllPages)}
                >
                  {isSelectAllPages
                    ? "Clear selection"
                    : `Select all ${totalRecords} records`}
                </Button>
              </Group>
            </Paper>
          )}

        <Divider
          my="md"
          label={`Records (${totalRecords})`}
          labelPosition="left"
        />

        <AUTable
          selectable={true}
          selectedIds={selectedRecordIds}
          onSelectedIdsChange={(ids) => {
            const numericIds = ids.filter(
              (id): id is number => typeof id === "number",
            );
            setSelectedRecordIds(numericIds);
            if (numericIds.length < currentPageCount)
              setIsSelectAllPages(false);
          }}
          loading={isLoading}
          data={details?.data ?? []}
          columns={definedColumns}
          pagination={{
            onPageChange: (p) => setPage(p),
            page,
            total: totalRecords,
            onPerPageChange: setPerPage,
            perPage,
          }}
        />

        <BatchDetailEditModal
          opened={opened}
          onClose={handleModalClose}
          record={selectedRecord}
          refetchDetails={refetch}
        />
      </Paper>
    </Stack>
  );
}
