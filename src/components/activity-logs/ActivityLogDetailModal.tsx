"use client";

import { Modal, Stack, Group, Text, Badge, Divider, Box, Table, Paper } from "@mantine/core";
import { BsClipboardData, BsPerson, BsCalendar, BsGlobe, BsLaptop, BsTag, BsFileEarmark, BsFileEarmarkImage, BsFileEarmarkPdf, BsFileEarmarkZip } from "react-icons/bs";
import { TActivityLog } from "@/lib/api/activity-log.api";

interface Props {
  opened: boolean;
  onClose: () => void;
  log: TActivityLog | null;
  userMap?: Map<number, string>;
  companyMap?: Map<number, string>;
  smtpMap?: Map<number, string>;
  templateMap?: Map<number, string>;
}

export default function ActivityLogDetailModal({ opened, onClose, log, userMap, companyMap, smtpMap, templateMap }: Props) {
  if (!log) return null;

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString(undefined, {
      weekday: "short", year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  };

  const eventBadge = (value: string | null) => {
    const colors: Record<string, string> = {
      created: "green", updated: "blue", deleted: "red",
      restored: "yellow", login: "teal", logout: "gray",
    };
    return (
      <Badge color={value ? colors[value] || "gray" : "gray"} variant="light" size="md" tt="capitalize">
        {value || "—"}
      </Badge>
    );
  };

  let parsedProps: Record<string, unknown> | null = null;
  let attributes: Record<string, unknown> | null = null;
  try {
    parsedProps = JSON.parse(log.properties);
    if (parsedProps?.attributes) {
      attributes = parsedProps.attributes as Record<string, unknown>;
    }
  } catch {
    parsedProps = null;
  }

  const resolveId = (key: string, val: number): string | null => {
    switch (key) {
      case "created_by":
      case "updated_by":
        return userMap?.get(val) ?? null;
      case "company_id":
        return companyMap?.get(val) ?? null;
      case "setting_smtp_id":
        return smtpMap?.get(val) ?? null;
      case "email_template_id":
        return templateMap?.get(val) ?? null;
      default:
        return null;
    }
  };

  const renderArrayValue = (arr: unknown[]) => {
    if (arr.length === 0) return <Text component="span" c="dimmed" size="sm">Empty</Text>;
    return (
      <Group gap={4}>
        {arr.map((item, i) => (
          <Badge key={i} variant="light" color="gray" size="sm">
            {typeof item === "object" && item !== null
              ? JSON.stringify(item)
              : String(item)}
          </Badge>
        ))}
      </Group>
    );
  };

  const renderObjectValue = (obj: Record<string, unknown>, depth = 0): React.ReactNode => {
    if (depth > 2) return <Text size="sm">[Complex Object]</Text>;
    return (
      <Box pl={depth > 0 ? 12 : 0}>
        {Object.entries(obj).map(([k, v]) => (
          <Group key={k} gap={4} mb={2}>
            <Text size="xs" c="dimmed" fw={500}>{k}:</Text>
            <Text size="xs">{renderUnknownValue(k, v, depth + 1)}</Text>
          </Group>
        ))}
      </Box>
    );
  };

  const renderBodyPreview = (html: string) => {
    return (
      <Paper withBorder p="sm" radius="sm" style={{ maxHeight: 220, overflow: "auto" }}>
        <Text size="xs" c="dimmed" mb={4}>HTML preview</Text>
        <div
          dangerouslySetInnerHTML={{
            __html: html.length > 500 ? html.slice(0, 500) + "..." : html,
          }}
          style={{ fontSize: 13, lineHeight: 1.6, wordBreak: "break-word" }}
        />
        {html.length > 500 && (
          <Text size="xs" c="blue" mt={4} fs="italic">Content truncated (full HTML stored)</Text>
        )}
      </Paper>
    );
  };

  const fileIcon = (name: string) => {
    const ext = name.split(".").pop()?.toLowerCase();
    if (["png", "jpg", "jpeg", "gif", "webp", "svg"].includes(ext || "")) return <BsFileEarmarkImage size={16} />;
    if (ext === "pdf") return <BsFileEarmarkPdf size={16} />;
    if (["zip", "rar", "7z", "tar", "gz"].includes(ext || "")) return <BsFileEarmarkZip size={16} />;
    return <BsFileEarmark size={16} />;
  };

  const renderAttachments = (atts: unknown[]) => {
    return (
      <Stack gap={6}>
        {atts.map((att: unknown, i: number) => {
          const a = att as Record<string, unknown>;
          const name = (a.original_name || a.file_name || `Attachment ${i + 1}`) as string;
          return (
            <Group key={i} gap={8}>
              {fileIcon(name)}
              <Text size="sm">{name}</Text>
              {!!a.file_size && (
                <Text size="xs" c="dimmed">
                  {(a.file_size as number) > 1024
                    ? `${((a.file_size as number) / 1024).toFixed(1)} KB`
                    : `${a.file_size} B`}
                </Text>
              )}
              {!!a.mime_type && (
                <Badge size="xs" variant="light" color="gray">{a.mime_type as string}</Badge>
              )}
            </Group>
          );
        })}
      </Stack>
    );
  };

  const renderUnknownValue = (key: string, val: unknown, depth = 0): React.ReactNode => {
    if (val === null || val === undefined) return <Text component="span" c="dimmed" size="sm">—</Text>;

    if (Array.isArray(val)) {
      return renderArrayValue(val);
    }

    if (typeof val === "object") {
      return renderObjectValue(val as Record<string, unknown>, depth);
    }

    if (typeof val === "string") {
      if ((val.startsWith("[") || val.startsWith("{")) && (val.endsWith("]") || val.endsWith("}"))) {
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) return renderArrayValue(parsed);
          if (typeof parsed === "object" && parsed !== null) return renderObjectValue(parsed, depth);
        } catch {}
      }

      if (key === "body" || key === "body_html") return renderBodyPreview(val);

      const num = Number(val);
      if (!isNaN(num)) {
        const resolved = resolveId(key, num);
        if (resolved) return resolved;
      }
    }

    if (typeof val === "number") {
      const resolved = resolveId(key, val);
      if (resolved) return resolved;
    }

    return String(val);
  };

  const shortType = log.subject_type?.split("\\").pop() || "—";

  const metaRows = [
    { icon: <BsTag size={14} />, label: "Log Name", value: log.log_name },
    { icon: <BsClipboardData size={14} />, label: "Subject Type", value: shortType },
    { icon: <BsPerson size={14} />, label: "User", value: log.user || "System" },
    { icon: <BsCalendar size={14} />, label: "Date", value: formatDate(log.created_at) },
  ];

  const detailsRows: { icon: React.ReactNode; label: string; value: string }[] = [];
  if (parsedProps?.ip) {
    detailsRows.push({ icon: <BsGlobe size={14} />, label: "IP Address", value: parsedProps.ip as string });
  }
  if (parsedProps?.user_agent) {
    detailsRows.push({ icon: <BsLaptop size={14} />, label: "User Agent", value: parsedProps.user_agent as string });
  }

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="xs">
          <Text fw={600} size="lg">Activity Log #{log.id}</Text>
          {eventBadge(log.event)}
        </Group>
      }
      size="lg"
      padding="lg"
      styles={{ title: { width: "100%" } }}
    >
      <Stack gap="md">
        <Box>
          <Text size="sm" c="dimmed" fw={500} mb={4}>Description</Text>
          <Text size="md">{log.description}</Text>
        </Box>

        <Divider />

        <Box>
          <Text size="sm" c="dimmed" fw={500} mb={8}>Metadata</Text>
          <Table>
            <Table.Tbody>
              {metaRows.map((row, i) => (
                <Table.Tr key={i}>
                  <Table.Td width={40}>{row.icon}</Table.Td>
                  <Table.Td width={140}>
                    <Text size="sm" c="dimmed">{row.label}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" tt={row.label === "Log Name" ? "capitalize" : undefined}>{row.value}</Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Box>

        {detailsRows.length > 0 && (
          <>
            <Divider />
            <Box>
              <Text size="sm" c="dimmed" fw={500} mb={8}>Request Details</Text>
              <Table>
                <Table.Tbody>
                  {detailsRows.map((row, i) => (
                    <Table.Tr key={i}>
                      <Table.Td width={40}>{row.icon}</Table.Td>
                      <Table.Td width={140}>
                        <Text size="sm" c="dimmed">{row.label}</Text>
                      </Table.Td>
                      <Table.Td>
                        <Text size="sm" style={{ wordBreak: "break-all" }}>{row.value}</Text>
                      </Table.Td>
                    </Table.Tr>
                  ))}
                </Table.Tbody>
              </Table>
            </Box>
          </>
        )}

        {attributes && Object.keys(attributes).length > 0 && (
          <>
            <Divider />
            <Box>
              <Text size="sm" c="dimmed" fw={500} mb={8}>Changed Attributes</Text>
              <Table striped highlightOnHover withTableBorder>
                <Table.Thead>
                  <Table.Tr>
                    <Table.Th>Attribute</Table.Th>
                    <Table.Th>Value</Table.Th>
                  </Table.Tr>
                </Table.Thead>
                <Table.Tbody>
                  {Object.entries(attributes).map(([key, val]) => {
                    const isAttachmentField = key === "attachments" && Array.isArray(val);
                    return (
                      <Table.Tr key={key}>
                        <Table.Td>
                          <Text size="sm" fw={500} style={{ whiteSpace: "nowrap" }}>{key}</Text>
                        </Table.Td>
                        <Table.Td>
                          {isAttachmentField
                            ? renderAttachments(val)
                            : (
                              <Text size="sm" style={{ wordBreak: "break-word" }}>
                                {renderUnknownValue(key, val)}
                              </Text>
                            )
                          }
                        </Table.Td>
                      </Table.Tr>
                    );
                  })}
                </Table.Tbody>
              </Table>
            </Box>
          </>
        )}

        {!parsedProps && (
          <>
            <Divider />
            <Box>
              <Text size="sm" c="dimmed" fw={500} mb={4}>Raw Properties</Text>
              <Text size="xs" style={{ whiteSpace: "pre-wrap", wordBreak: "break-word", fontFamily: "monospace" }}>
                {log.properties || "—"}
              </Text>
            </Box>
          </>
        )}
      </Stack>
    </Modal>
  );
}
