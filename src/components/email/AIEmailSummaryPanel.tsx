"use client";

import { Text, Loader, Button, Paper, Group, Stack } from "@mantine/core";
import { AiOutlineBulb, AiOutlineReload } from "react-icons/ai";
import AIErrorDisplay from "./AIErrorDisplay";

function renderMarkdown(text: string): string {
  const html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/~~(.+?)~~/g, "<del>$1</del>")
    .replace(/`{1,3}([^`]+)`{1,3}/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = html.split("\n");
  const result: string[] = [];
  let inList = false;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      if (inList) { result.push("</ul>"); inList = false; }
      const level = headingMatch[1].length;
      result.push(`<h${level + 3}>${headingMatch[2]}</h${level + 3}>`);
      continue;
    }
    const listMatch = line.match(/^[\*\-\+]\s+(.+)/);
    if (listMatch) {
      if (!inList) { result.push("<ul>"); inList = true; }
      result.push(`<li>${listMatch[1]}</li>`);
      continue;
    }
    const numListMatch = line.match(/^\d+\.\s+(.+)/);
    if (numListMatch) {
      if (!inList) { result.push("<ol>"); inList = true; }
      result.push(`<li>${numListMatch[1]}</li>`);
      continue;
    }
    const blockMatch = line.match(/^>\s+(.+)/);
    if (blockMatch) {
      if (inList) { result.push("</ul>"); inList = false; }
      result.push(`<blockquote>${blockMatch[1]}</blockquote>`);
      continue;
    }
    if (inList) { result.push("</ul>"); inList = false; }
    if (line.trim() === "") {
      result.push("");
    } else {
      result.push(`<p>${line}</p>`);
    }
  }
  if (inList) result.push("</ul>");

  return result.join("\n");
}

interface Props {
  body: string;
  emailId?: number | null;
  summary: string | null;
  isLoading: boolean;
  error?: string | null;
  onSummarize: () => void;
}

export default function AIEmailSummaryPanel({ body, summary, isLoading, error, onSummarize }: Props) {

  if (!summary && !isLoading) {
    return (
      <Button
        variant="light"
        color="yellow"
        size="sm"
        leftSection={<AiOutlineBulb size={16} />}
        onClick={onSummarize}
        disabled={!body || body.length < 10}
      >
        Summarize with AI
      </Button>
    );
  }

  return (
    <Paper withBorder p="md" radius="md" bg="yellow.0">
      <Group justify="space-between" mb="xs">
        <Group gap="xs">
          <AiOutlineBulb size={18} color="#e6a700" />
          <Text fw={700} size="sm" c="yellow.8">
            AI Summary
          </Text>
        </Group>
        <Group gap="xs">
          <Button
            variant="subtle"
            color="gray"
            size="compact-xs"
            leftSection={<AiOutlineReload size={12} />}
            onClick={onSummarize}
            loading={isLoading}
          >
            Regenerate
          </Button>
        </Group>
      </Group>

      {isLoading ? (
        <Stack gap="xs" py="sm">
          <Group gap="sm">
            <Loader size="sm" color="yellow" />
            <Text size="sm" c="dimmed">Generating summary...</Text>
          </Group>
          <Text size="xs" c="dimmed" pl="xl">This may take 30–60 seconds on the first call.</Text>
        </Stack>
      ) : error ? (
        <AIErrorDisplay message={error} onRetry={onSummarize} feature="summary" />
      ) : summary ? (
        <div
          className="prose prose-sm max-w-none"
          style={{ lineHeight: 1.7 }}
          dangerouslySetInnerHTML={{ __html: renderMarkdown(summary) }}
        />
      ) : null}
    </Paper>
  );
}
