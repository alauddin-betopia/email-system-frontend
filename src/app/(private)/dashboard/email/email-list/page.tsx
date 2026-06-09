"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ActionIcon,
  Box,
  Button,
  Paper,
  Pagination,
  Group,
  Text,
  Tooltip,
  Modal,
  Stack,
  Divider,
  SimpleGrid,
  Badge,
  Loader,
  Table,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";

// Icons
import { 
  AiOutlinePlus, 
  AiOutlineTeam, 
  AiOutlineEye, 
  AiOutlineFileText,
  AiOutlineDownload,
  AiOutlineArrowLeft,
} from "react-icons/ai";
import { 
  MdEmail 
} from "react-icons/md";

// Internal Components
import AUTable, { TableColumn } from "@/components/ui/table/au-table";
import TableHeader from "@/components/ui/table/table-header";
import { useEmails, useShowEmailRecipients } from "@/lib/api/email.api";
import { useEmailSummary } from "@/lib/api/ai.api";
import AIEmailSummaryPanel from "@/components/email/AIEmailSummaryPanel";
import { useThemeStore } from "@/store/theme-store";
import { marked } from "marked";

/* ============================================================
   TYPE DEFINITIONS
   ============================================================ */
type TEmail = {
  id: number;
  code: string;
  subject: string;
  recipients_count: number;
  created_by: number;
};

/* ============================================================
   PREVIEW MODAL COMPONENT (Uses the show-recipients API)
   ============================================================ */
function EmailPreviewModal({
  emailId,
  opened,
  onClose,
}: {
  emailId: string | null;
  opened: boolean;
  onClose: () => void;
}) {
  const { data: apiResponse, isLoading } = useShowEmailRecipients(emailId as string, 1);
  const stats = apiResponse?.email_stats || {};
  const { colorScheme } = useThemeStore();
  const isDark = colorScheme === "dark";

  const [selectedFile, setSelectedFile] = useState<any | null>(null);
  const [fileContent, setFileContent] = useState<string | null>(null);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const emailSummary = useEmailSummary();
  const originalBody = apiResponse?.body || "";
  const summaryResult = emailSummary.data?.summary ?? null;

  const handleSummarize = () => {
    if (!originalBody) return;
    emailSummary.mutate(
      { body: originalBody, email_id: Number(emailId) },
    );
  };

  const handleAttachmentClick = (file: any) => {
    if (selectedFile?.id === file.id) {
      clearPreview();
      return;
    }
    setSelectedFile(file);
    setFileContent(null);
    setFileError(null);

    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
    const fileUrl = `${baseUrl}/v1/email/download/${emailId}/${file.id}`;
    const fileExt = (file.file_ext || file.file_name?.split(".").pop() || "").toLowerCase();
    const mime = (file.mime_type || "").toLowerCase();
    const needsFetch = mime.includes("csv") || fileExt === "csv" || fileExt === "md" || fileExt === "markdown" || mime.startsWith("text/") || ["txt", "log"].includes(fileExt);

    if (needsFetch) {
      setFileLoading(true);
      fetch(fileUrl)
        .then((res) => {
          if (!res.ok) throw new Error("Failed to load file");
          return res.text();
        })
        .then((text) => {
          setFileContent(text);
          setFileLoading(false);
        })
        .catch((err) => {
          setFileError(err.message);
          setFileLoading(false);
        });
    }
  };

  const clearPreview = () => {
    setSelectedFile(null);
    setFileContent(null);
    setFileError(null);
  };

  const renderCsvTable = (content: string) => {
    const lines = content.trim().split("\n");
    if (lines.length === 0) return <Text c="dimmed">Empty file</Text>;
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((line) => line.split(",").map((c) => c.trim()));

    return (
      <Box style={{ overflowX: "auto" }}>
        <Table striped highlightOnHover withTableBorder>
          <Table.Thead>
            <Table.Tr>
              {headers.map((h, i) => (
                <Table.Th key={i}>{h}</Table.Th>
              ))}
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((row, i) => (
              <Table.Tr key={i}>
                {row.map((cell, j) => (
                  <Table.Td key={j}>{cell}</Table.Td>
                ))}
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Box>
    );
  };

  const renderFilePreview = () => {
    if (!selectedFile) return null;

    const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
    const fileUrl = `${baseUrl}/v1/email/download/${emailId}/${selectedFile.id}`;
    const fileExt = (selectedFile.file_ext || selectedFile.file_name?.split(".").pop() || "").toLowerCase();
    const mime = (selectedFile.mime_type || "").toLowerCase();

    const isImage = mime.startsWith("image/") || ["jpg", "jpeg", "png", "gif", "webp", "svg", "bmp"].includes(fileExt);
    const isPdf = mime === "application/pdf" || fileExt === "pdf";
    const isCsv = mime.includes("csv") || fileExt === "csv";
    const isMarkdown = fileExt === "md" || fileExt === "markdown";
    const isText = mime.startsWith("text/") || ["txt", "log"].includes(fileExt);

    if (isImage) {
      return (
        <Box style={{ textAlign: "center" }}>
          <img
            src={fileUrl}
            alt={selectedFile.original_name || selectedFile.file_name}
            style={{ maxWidth: "100%", maxHeight: "60vh", objectFit: "contain", borderRadius: 4 }}
          />
        </Box>
      );
    }

    if (isPdf) {
      return (
        <iframe
          src={fileUrl}
          style={{ width: "100%", height: "60vh", border: "none", borderRadius: 4 }}
          title={selectedFile.original_name || selectedFile.file_name}
        />
      );
    }

    if (isCsv) {
      if (fileLoading) return <Loader />;
      if (fileError) return <Text c="red">{fileError}</Text>;
      if (fileContent) return renderCsvTable(fileContent);
      return null;
    }

    if (isMarkdown) {
      if (fileLoading) return <Loader />;
      if (fileError) return <Text c="red">{fileError}</Text>;
      if (fileContent) {
        const html = marked.parse(fileContent);
        return (
          <Paper withBorder p="md" style={{ maxHeight: "55vh", overflowY: "auto" }}>
            <div className="prose prose-sm max-w-none" dangerouslySetInnerHTML={{ __html: html }} />
          </Paper>
        );
      }
      return null;
    }

    if (isText) {
      if (fileLoading) return <Loader />;
      if (fileError) return <Text c="red">{fileError}</Text>;
      if (fileContent) {
        return (
          <Paper
            withBorder
            p="md"
            style={{ maxHeight: "55vh", overflowY: "auto", whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: 13 }}
          >
            {fileContent}
          </Paper>
        );
      }
      return null;
    }

    return (
      <Stack align="center" py="xl" gap="md">
        <AiOutlineFileText size={48} />
        <Text c="dimmed" ta="center">
          Preview not available for <b>{fileExt.toUpperCase() || "this"}</b> files.
        </Text>
        <Button
          component="a"
          href={fileUrl}
          target="_blank"
          variant="light"
          color="indigo"
          leftSection={<AiOutlineDownload size={16} />}
        >
          Download File
        </Button>
      </Stack>
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={() => { clearPreview(); onClose(); }}
      title={
        <Group gap="xs">
          {selectedFile && (
            <ActionIcon variant="subtle" color="gray" onClick={clearPreview} size="sm">
              <AiOutlineArrowLeft size={16} />
            </ActionIcon>
          )}
          <Text fw={700} size="lg">
            {selectedFile ? selectedFile.original_name || selectedFile.file_name : "Email Preview & Stats"}
          </Text>
        </Group>
      }
      size="xl"
      radius="md"
      centered
    >
      {isLoading ? (
        <Stack align="center" py="xl">
          <Loader size="md" color="indigo" />
          <Text size="sm" c="dimmed">Fetching email details...</Text>
        </Stack>
      ) : (
        <Stack gap="md">
          <SimpleGrid cols={4}>
            <Paper withBorder p="xs" radius="md" bg={isDark ? "orange.9" : "orange.0"}>
              <Text size="xs" c={isDark ? "orange.1" : "dimmed"} fw={700}>TOTAL SENT</Text>
              <Text size="xl" fw={800} c={isDark ? "white" : "orange"}>{stats.Send || 0}</Text>
            </Paper>
            <Paper withBorder p="xs" radius="md" bg={isDark ? "blue.9" : "blue.0"}>
              <Text size="xs" c={isDark ? "blue.1" : "dimmed"} fw={700}>DELIVERED</Text>
              <Text size="xl" fw={800} c={isDark ? "white" : "blue"}>{stats.Delivery || 0}</Text>
            </Paper>
            <Paper withBorder p="xs" radius="md" bg={isDark ? "green.9" : "green.0"}>
              <Text size="xs" c={isDark ? "green.1" : "dimmed"} fw={700}>OPENED</Text>
              <Text size="xl" fw={800} c={isDark ? "white" : "green"}>{stats.Open || 0}</Text>
            </Paper>
            <Paper withBorder p="xs" radius="md" bg={isDark ? "red.9" : "red.0"}>
              <Text size="xs" c={isDark ? "red.1" : "dimmed"} fw={700}>BOUNCED</Text>
              <Text size="xl" fw={800} c={isDark ? "white" : "red"}>{stats.Bounce || 0}</Text>
            </Paper>
          </SimpleGrid>

          <AIEmailSummaryPanel
            body={originalBody}
            emailId={emailId ? Number(emailId) : null}
            summary={summaryResult}
            isLoading={emailSummary.isPending}
            onSummarize={handleSummarize}
            error={emailSummary.error ? (emailSummary.error as any)?.response?.data?.message || (emailSummary.error as any)?.message : null}
          />

          <Box>
            <Text fw={700} size="sm" mb="xs">Email Attachments</Text>
            {apiResponse?.attachments?.length > 0 ? (
              <>
                <Divider label="Attachments" labelPosition="center" />
                <Group gap="xs">
                  {apiResponse.attachments.map((file: any, index: number) => (
                    <Tooltip key={file.id || index} label="Click to preview">
                      <Badge
                        variant={selectedFile?.id === file.id ? "filled" : "light"}
                        color="indigo"
                        leftSection={<AiOutlineDownload size={12} />}
                        radius="sm"
                        style={{ cursor: "pointer" }}
                        onClick={() => handleAttachmentClick(file)}
                      >
                        {file.original_name || file.file_name || `Attachment-${index + 1}`}
                      </Badge>
                    </Tooltip>
                  ))}
                </Group>
              </>
            ) : (
              <Text size="xs" c="dimmed" fs="italic">No attachments found.</Text>
            )}
          </Box>

          {selectedFile ? (
            <>
              <Divider label="File Preview" labelPosition="center" />
              {renderFilePreview()}
            </>
          ) : (
            <>
              <Divider label="Email Content" labelPosition="center" />
              <Box>
                <Text size="xs" c="dimmed" fw={700} tt="uppercase">Subject</Text>
                <Text fw={600} size="md">{apiResponse?.subject || "No Subject"}</Text>
              </Box>

              <Paper withBorder p="md" radius="sm" bg="gray.0" style={{ maxHeight: 350, overflowY: "auto" }}>
                <div
                  className="prose prose-sm max-w-none text-gray-800"
                  dangerouslySetInnerHTML={{ __html: apiResponse?.body || "<i>No body content.</i>" }}
                />
              </Paper>
            </>
          )}

          <Button variant="filled" color="indigo" onClick={() => { clearPreview(); onClose(); }}>
            Close Preview
          </Button>
        </Stack>
      )}
    </Modal>
  );
}

/* ============================================================
   MAIN PAGE COMPONENT
   ============================================================ */
export default function EmailManagementPage() {
  const { colorScheme } = useThemeStore();
  const router = useRouter();
  const isDark = colorScheme === "dark";

  /* --- State --- */
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [modalOpened, { open: openModal, close: closeModal }] = useDisclosure(false);

  /* --- Data Fetching --- */
  const { data, isLoading } = useEmails(page, searchQuery);
  const emails = data?.emails || [];
  const total = data?.total || 0;
  const perPage = data?.perPage || 10;

  /* --- Handlers --- */
  const handleViewDetails = (id: number) => {
    setSelectedEmailId(id.toString());
    openModal();
  };

  /* --- Table Columns --- */
  const columns: TableColumn<TEmail>[] = [
    { label: "CODE", accessor: "code", width: "200px" },
    { label: "SUBJECT", accessor: "subject", width: "300px" },
    {
      label: "RECIPIENTS",
      accessor: "recipients_count",
      width: "150px",
      align: "center",
      render: (row) => <Badge color="gray" variant="outline">{row.recipients_count}</Badge>
    },
    { label: "CREATED BY", accessor: "created_by", width: "150px" },
    {
      label: "ACTION",
      accessor: "id",
      width: "140px",
      align: "center",
      render: (email) => (
        <div className="flex justify-center gap-2">
          <Tooltip label="Quick Preview">
            <ActionIcon
              variant="light"
              color="indigo"
              size="md"
              onClick={() => handleViewDetails(email.id)}
            >
              <AiOutlineEye size={18} />
            </ActionIcon>
          </Tooltip>
          <Tooltip label="Recipient Details">
            <ActionIcon
              variant="light"
              color="orange"
              size="md"
              onClick={() => router.push(`/dashboard/email/email-list/${email.id}`)}
            >
              <AiOutlineTeam size={18} />
            </ActionIcon>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <>
      <Paper
        unstyled
        shadow="md"
        radius="lg"
        className={`p-6 mt-5 border rounded-lg ${
          isDark ? "border-border bg-card" : "bg-white border-gray-100"
        }`}
      >
        <Box className="w-full">
          {/* Header */}
          <TableHeader
            label="Email Marketing"
            icon={<MdEmail size={24} color="#5F61E6" />}
            searchInputProps={{
              value: searchQuery,
              onChange: (e) => {
                setSearchQuery(e.currentTarget.value);
                setPage(1);
              },
              placeholder: "Search subject or code...",
            }}
            rightSection={
              <Button
                onClick={() => router.push("/dashboard/email/email-list/create")}
                leftSection={<AiOutlinePlus />}
                bg="#5F61E6"
              >
                Create
              </Button>
            }
          />

          {/* Table */}
          <Box mt="md">
            <AUTable
              loading={isLoading}
              selectable={false}
              columns={columns}
              data={emails}
            />

            {/* Pagination */}
            <div className="flex justify-between items-center mt-6">
              <Text size="sm" color="dimmed">
                Showing {(page - 1) * perPage + 1} to{" "}
                {Math.min(page * perPage, total)} of {total} entries
              </Text>

              <Group justify="flex-end">
                <Pagination
                  total={Math.ceil(total / perPage)}
                  value={page}
                  onChange={setPage}
                  color="#5F61E6"
                  radius="md"
                />
              </Group>
            </div>
          </Box>
        </Box>
      </Paper>

      {/* Detail View Modal */}
      <EmailPreviewModal 
        emailId={selectedEmailId} 
        opened={modalOpened} 
        onClose={closeModal} 
      />
    </>
  );
}
