"use client";

import { useState } from "react";
import { Modal, Stack, Text, Button, Select, Textarea, Paper, Loader, Group, CopyButton, ActionIcon, Tooltip } from "@mantine/core";
import { AiOutlineSend, AiOutlineCheck, AiOutlineCopy } from "react-icons/ai";
import { useComposeEmail, ReplyTone } from "@/lib/api/ai.api";
import AIErrorDisplay from "./AIErrorDisplay";

interface Props {
  opened: boolean;
  onClose: () => void;
  onApply: (subject: string, body: string) => void;
}

export default function AIComposeModal({ opened, onClose, onApply }: Props) {
  const [prompt, setPrompt] = useState("");
  const [tone, setTone] = useState<ReplyTone>("professional");
  const compose = useComposeEmail();
  const composeError = compose.error
    ? (compose.error as any)?.response?.data?.message || (compose.error as any)?.message
    : null;

  const handleCompose = () => {
    if (prompt.trim().length >= 10) {
      compose.mutate({ prompt, tone });
    }
  };

  const parsedSubject = compose.data?.email_content?.match(/SUBJECT:\s*(.+)/)?.[1]?.trim() || "";
  const parsedBody = compose.data?.email_content
    ? compose.data.email_content.replace(/SUBJECT:\s*.+(\n|$)/, "").trim()
    : "";

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Text fw={700}>Compose with AI</Text>}
      size="lg"
      centered
    >
      <Stack gap="md">
        <Textarea
          label="Describe the email you want to write"
          placeholder="e.g., Write a follow-up email to a client about the Q2 proposal..."
          minRows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.currentTarget.value)}
          required
        />

        <Select
          label="Tone"
          value={tone}
          onChange={(val) => setTone(val as ReplyTone)}
          data={[
            { value: "professional", label: "Professional" },
            { value: "friendly", label: "Friendly" },
            { value: "concise", label: "Concise" },
            { value: "formal", label: "Formal" },
          ]}
        />

        <Button
          color="indigo"
          leftSection={compose.isPending ? <Loader size="xs" /> : <AiOutlineSend size={14} />}
          onClick={handleCompose}
          loading={compose.isPending}
          disabled={!prompt || prompt.trim().length < 10}
        >
          {compose.isPending ? "Composing..." : "Compose Email"}
        </Button>
        {compose.isPending && (
          <Text size="sm" c="dimmed">AI is composing your email. This may take 30–60 seconds.</Text>
        )}

        {composeError && (
          <AIErrorDisplay message={composeError} onRetry={handleCompose} feature="composer" />
        )}

        {compose.data && (
          <>
            {parsedSubject && (
              <Paper withBorder p="sm" radius="sm" bg="blue.0">
                <Text size="xs" fw={600} c="dimmed">Subject:</Text>
                <Text fw={500}>{parsedSubject}</Text>
              </Paper>
            )}

            <Paper withBorder p="sm" radius="sm" bg="white" pos="relative">
              <Group justify="flex-end" mb="xs">
                <CopyButton value={compose.data.email_content}>
                  {({ copied, copy }) => (
                    <Tooltip label={copied ? "Copied" : "Copy"}>
                      <ActionIcon variant="subtle" color={copied ? "teal" : "gray"} onClick={copy} size="sm">
                        {copied ? <AiOutlineCheck size={14} /> : <AiOutlineCopy size={14} />}
                      </ActionIcon>
                    </Tooltip>
                  )}
                </CopyButton>
              </Group>
              <Textarea
                value={parsedBody || compose.data.email_content}
                readOnly
                minRows={6}
                autosize
              />
            </Paper>

            <Group justify="flex-end">
              <Button variant="outline" color="gray" onClick={onClose}>Cancel</Button>
              <Button color="indigo" onClick={() => { onApply(parsedSubject, parsedBody || compose.data!.email_content); onClose(); }}>
                Use This Email
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Modal>
  );
}
