"use client";

import { useState } from "react";
import { ActionIcon, Box, Button, Paper, Pagination, Group, Badge, Text, Tooltip, Stack, Divider, SimpleGrid, Skeleton } from "@mantine/core";
import { useDebouncedValue } from "@mantine/hooks";
import { modals } from "@mantine/modals";
import { AiOutlinePlus, AiOutlineMail, AiOutlineEdit, AiOutlineDelete, AiOutlineEye, AiOutlineTeam, AiOutlineDownload } from "react-icons/ai";
import { GrAttachment } from "react-icons/gr";
import { useRouter } from "next/navigation";

import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useThemeStore } from "@/store/theme-store";
import { useGetCampaigns, TCampaign, useDeleteCampaignMutation, useGetCampaignById } from "@/lib/api/campaign.api";

interface CampaignListViewProps {
  status?: "draft" | "scheduled" | "completed" | "failed";
  title: string;
  subtitle?: string;
}

/* --- 1. MODAL CONTENT COMPONENT (Handles Single Fetch) --- */
const CampaignDetailContent = ({ id }: { id: number }) => {
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";
  const { data: campaign, isLoading } = useGetCampaignById(id);

  // Update this to your actual backend storage URL
  const API_BASE = process.env.NEXT_PUBLIC_API_URL; 

  const handleDownload = (filePath: string) => {
    const fileName = filePath.split('/').pop() || "";
    const fullUrl = `${API_BASE}/v1/campaign/download/${id}/${fileName}`;
    
    // Trigger download
    const link = document.createElement("a");
    link.href = fullUrl;
    link.setAttribute("target", "_blank");
    // This helps suggest a filename to the browser
    link.setAttribute("download", fileName.split('_')[0] || fileName);
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading) {
    return (
      <Stack gap="md">
        <SimpleGrid cols={3}><Skeleton height={70} /><Skeleton height={70} /><Skeleton height={70} /></SimpleGrid>
        <Skeleton height={30} width="30%" />
        <Skeleton height={150} />
      </Stack>
    );
  }

  if (!campaign) return <Text c="red" ta="center">Error loading details.</Text>;

  return (
    <Stack gap="md">
      {/* Stats Section */}
      <SimpleGrid cols={4}>
        <Paper withBorder p="xs" radius="md" bg={isDark ? "orange.9" : "orange.0"}>
          <Text size="xs" c={isDark ? "orange.1" : "dimmed"} fw={700}>TOTAL SENT</Text>
          <Text size="xl" fw={800} c={isDark ? "white" : "orange"}>{campaign.email_stats?.Send || 0}</Text>
        </Paper>
        <Paper withBorder p="xs" radius="md" bg={isDark ? "blue.9" : "blue.0"}>
          <Text size="xs" c={isDark ? "blue.1" : "dimmed"} fw={700}>DELIVERED</Text>
          <Text size="xl" fw={800} c={isDark ? "white" : "blue"}>{campaign.email_stats?.Delivery || 0}</Text>
        </Paper>
        <Paper withBorder p="xs" radius="md" bg={isDark ? "green.9" : "green.0"}>
          <Text size="xs" c={isDark ? "green.1" : "dimmed"} fw={700}>OPENED</Text>
          <Text size="xl" fw={800} c={isDark ? "white" : "green"}>{campaign.email_stats?.Open || 0}</Text>
        </Paper>
        <Paper withBorder p="xs" radius="md" bg={isDark ? "red.9" : "red.0"}>
          <Text size="xs" c={isDark ? "red.1" : "dimmed"} fw={700}>BOUNCED</Text>
          <Text size="xl" fw={800} c={isDark ? "white" : "red"}>{campaign.email_stats?.Bounce || 0}</Text>
        </Paper>
      </SimpleGrid>

      {/* Attachments Section */}
      <Box>
        <Text fw={700} size="sm" mb="xs">Campaign Attachments</Text>
        {campaign.attachments && campaign.attachments.length > 0 ? (
          <Group gap="xs">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {campaign.attachments.map((file: any) => {
                const rawName = file.file_name.split('/').pop() || "";
                const displayName = rawName.replace(/_\d+(\.[^.]+)$/, '$1');

                return (
                  <Button
                    key={file.id}
                    variant="light"
                    color="indigo"
                    size="compact-sm"
                    leftSection={<AiOutlineDownload size={14} />}
                    onClick={() => handleDownload(file.file_name)}
                  >
                    #{file.id} - {displayName}
                  </Button>
                );
            })}
          </Group>
        ) : (
          <Text size="xs" c="dimmed" fs="italic">No attachments found.</Text>
        )}
      </Box>

      <Divider label="Email Template Preview" labelPosition="center" />

      {/* Template Preview Section */}
      <Box>
        <Text fw={700} size="sm" mb="xs">Subject: <span style={{ fontWeight: 400 }}>{campaign.subject}</span></Text>
        <Paper 
          withBorder 
          p="md" 
          bg={isDark ? "#25262B" : "gray.0"} 
          style={{ maxHeight: '350px', overflowY: 'auto', borderRadius: '8px' }}
        >
          {campaign.template?.body ? (
            <div 
              style={{ color: isDark ? '#C1C2C5' : '#000' }}
              dangerouslySetInnerHTML={{ __html: campaign.template.body }} 
            />
          ) : (
            <Text c="dimmed" fs="italic" ta="center" py="xl">No content available.</Text>
          )}
        </Paper>
      </Box>

      <Button fullWidth onClick={() => modals.closeAll()} variant="light" color="gray">
        Close Preview
      </Button>
    </Stack>
  );
};

export default function CampaignListView({ status, title, subtitle }: CampaignListViewProps) {
  const { colorScheme } = useThemeStore();
  const router = useRouter();
  const isDark = colorScheme === "dark";

  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch] = useDebouncedValue(searchQuery, 400);

  /* --- API --- */
  const { data, isLoading } = useGetCampaigns({
    page,
    per_page: 10,
    search: debouncedSearch,
    status: status,
  });

  const deleteMutation = useDeleteCampaignMutation();

  const openViewModal = (campaign: TCampaign) => {
      modals.open({
        title: <Text fw={700} size="lg">Campaign Overview: {campaign.name}</Text>,
        size: "xl",
        centered: true,
        children: <CampaignDetailContent id={campaign.id} />,
      });
    };

  /* --- HANDLERS --- */
  const openDeleteModal = (campaign: TCampaign) =>
    modals.openConfirmModal({
      title: 'Delete Campaign',
      centered: true,
      children: (
        <Text size="sm">
          Are you sure you want to delete <b>{campaign.name}</b>? This action is permanent. 
          Only campaigns in <b>draft</b> status can be deleted.
        </Text>
      ),
      labels: { confirm: 'Delete', cancel: 'Cancel' },
      confirmProps: { color: 'red', loading: deleteMutation.isPending },
      onConfirm: () => deleteMutation.mutate(campaign.id),
    });

  const columns: TableColumn<TCampaign>[] = [
    { label: "Code", accessor: "code", width: "150px" },
    { 
      label: "Campaign Name", 
      accessor: "name", 
      width: "250px",
      render: (row) => {
        const name = row.name || "N/A";
        const isLong = name.length > 30;
        const truncatedName = isLong ? `${name.substring(0, 30)}...` : name;

        return (
          <Tooltip 
            label={name} 
            disabled={!isLong} 
            multiline 
            w={300} 
            withArrow 
            position="bottom-start"
          >
            <Text size="sm" style={{ cursor: isLong ? 'help' : 'default' }}>
              {truncatedName}
            </Text>
          </Tooltip>
        );
      }
    },
    { 
      label: "Subject", 
      accessor: "subject", 
      width: "250px",
      render: (row) => {
        const subject = row.subject || "No Subject";
        const isLong = subject.length > 30;
        return (
          <Tooltip label={subject} disabled={!isLong} multiline w={300} withArrow position="bottom-start">
            <Text size="xs" c="dimmed">
              {isLong ? `${subject.substring(0, 30)}...` : subject}
            </Text>
          </Tooltip>
        );
      }
    },
    { label: "Schedule",
      accessor: "schedule", 
      width: "200px",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: ({ schedule }: any) => {
        if (!schedule || !schedule.scheduled_at) return <Text size="xs" c="dimmed">Not Scheduled</Text>;
        const date = new Date(schedule.scheduled_at).toLocaleString('en-GB', {
          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true
        });
        return (
          <Stack gap={0}>
            <Text size="xs" fw={600}>{date}</Text>
            <Badge size="xs" variant="light" color="gray" radius="xs">{schedule.timezone}</Badge>
          </Stack>
        );
      }
    },
    { 
      label: "Type", 
      // accessor: "schedule.schedule_type",
      accessor: "schedule", 
      width: "120px",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: ({ schedule }: any) => (
        <Badge variant="outline" size="sm" color="blue">
          {schedule?.schedule_type?.replace('_', ' ') || 'N/A'}
        </Badge>
      )
    },
    { 
      label: "Files", 
      accessor: "attachments", 
      width: "120px",
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      render: ({ attachments }: any) => (
        attachments?.length > 0 ? (
          <Badge color="indigo" variant="light" leftSection={<GrAttachment size={10} />}>
            {attachments.length} File(s)
          </Badge>
        ) : <Text size="xs" c="dimmed">None</Text>
      )
    },
    {
      label: "Status",
      accessor: "status",
      width: "120px",
      render: (row) => {
        const colors: Record<string, string> = { draft: "gray", scheduled: "blue", completed: "green", sent: "green", failed: "red" };
        return <Badge color={colors[row.status] || "gray"} variant="light" className="uppercase">{row.status}</Badge>;
      },
    },
    {
      label: "Actions",
      accessor: "id",
      width: "190px",
      align: "center",
      render: (row) => (
        <Group gap="xs" justify="center">
          <Tooltip label="View Details"><ActionIcon variant="light" color="cyan" onClick={() => openViewModal(row)}><AiOutlineEye size={18} /></ActionIcon></Tooltip>
          <Tooltip label="Edit Campaign">
            <ActionIcon variant="light" color="indigo" onClick={() => router.push(`/dashboard/campaign/create-campaign?id=${row.id}`)}>
              <AiOutlineEdit size={18} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Recipients"><ActionIcon variant="light" color="orange" onClick={() => router.push(`/dashboard/campaign/recipients/${row.id}`)}><AiOutlineTeam size={18} /></ActionIcon></Tooltip>
          {row.status === "draft" ? (
              <Tooltip label="Delete Draft">
                <ActionIcon variant="light" color="red" onClick={() => openDeleteModal(row)}>
                  <AiOutlineDelete size={18} />
                </ActionIcon>
              </Tooltip>
          ) : (
            <Tooltip label="Only drafts can be deleted">
              <ActionIcon variant="transparent" color="gray" style={{ cursor: 'not-allowed', opacity: 0.3 }}>
                <AiOutlineDelete size={18} />
              </ActionIcon>
            </Tooltip>
          )}
        </Group>
      ),
    },
  ];

  return (
    <Paper
      unstyled
      className={`p-6 mt-5 border rounded-lg shadow-sm ${
        isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"
      }`}
    >
      <TableHeader
        label={title}
        subtitle={subtitle}
        icon={<AiOutlineMail size={24} />}
        searchInputProps={{
          value: searchQuery,
          onChange: (e) => setSearchQuery(e.currentTarget.value),
          placeholder: "Search campaigns...",
        }}
        // rightSection={
        //   <Button
        //     onClick={() => router.push("/dashboard/campaign/create-campaign")}
        //     leftSection={<AiOutlinePlus />}
        //     bg="#5F61E6"
        //   >
        //     Add Campaign
        //   </Button>
        // }
      />

      <Box mt="md">
        <AUTable
          loading={isLoading}
          columns={columns}
          selectable={false}
          data={data?.data ?? []}
        />

        {data && Math.ceil(data.total / 10) > 1 && (
          <Group justify="flex-end" mt="xl">
            <Pagination
              total={Math.ceil(data.total / 10)}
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