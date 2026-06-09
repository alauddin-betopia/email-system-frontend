"use client";

import { useState } from "react";
import { Box, Text, Button, Paper, Group, Loader, Textarea, CopyButton, ActionIcon, Tooltip } from "@mantine/core";
import { AiOutlineSend, AiOutlineReload, AiOutlineCheck, AiOutlineCopy } from "react-icons/ai";
import AIReplyToneSelector from "./AIReplyToneSelector";
import AIFollowUpSuggestions from "./AIFollowUpSuggestions";
import AIErrorDisplay from "./AIErrorDisplay";
import { useGenerateReply, ReplyTone, GenerateReplyResult } from "@/lib/api/ai.api";

interface Props {
  conversation: string;
  onUseReply: (reply: string) => void;
}

export default function AIReplyPanel({ conversation, onUseReply }: Props) {
  const [tone, setTone] = useState<ReplyTone>("professional");
  const generateReply = useGenerateReply();

  const handleGenerate = () => {
    if (conversation.length >= 10) {
      generateReply.mutate({ conversation, tone });
    }
  };

  const result = generateReply.data;
  const errorMessage = generateReply.error
    ? (generateReply.error as any)?.response?.data?.message || (generateReply.error as any)?.message
    : null;

  return (
    <Paper withBorder p="md" radius="md" bg="blue.0">
      <Text fw={700} size="sm" mb="sm" c="blue.8">
        AI Reply Assistant
      </Text>

      <AIReplyToneSelector value={tone} onChange={setTone} />

      <Button
        variant="light"
        color="blue"
        size="sm"
        mt="sm"
        leftSection={generateReply.isPending ? <Loader size="xs" /> : <AiOutlineSend size={14} />}
        onClick={handleGenerate}
        loading={generateReply.isPending}
        disabled={!conversation || conversation.length < 10}
        fullWidth
      >
        {generateReply.isPending ? "Generating..." : "Generate Reply"}
      </Button>
      {generateReply.isPending && (
        <Text size="xs" c="dimmed" mt={4}>AI is processing. This may take 30–60 seconds.</Text>
      )}

      {errorMessage && (
        <Box mt="sm">
          <AIErrorDisplay message={errorMessage} onRetry={handleGenerate} feature="reply" />
        </Box>
      )}

      {result && (
        <Box mt="md">
          <Group justify="space-between" mb="xs">
            <Text size="xs" fw={600} c="dimmed">Suggested reply ({tone}):</Text>
            <CopyButton value={result.suggested_reply}>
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
            value={result.suggested_reply}
            readOnly
            minRows={3}
            autosize
            styles={{ input: { backgroundColor: "white" } }}
          />

          <Group gap="xs" mt="sm">
            <Button
              variant="filled"
              color="blue"
              size="compact-sm"
              leftSection={<AiOutlineSend size={12} />}
              onClick={() => onUseReply(result.suggested_reply)}
            >
              Use Reply
            </Button>
            <Button
              variant="subtle"
              color="gray"
              size="compact-sm"
              leftSection={<AiOutlineReload size={12} />}
              onClick={handleGenerate}
            >
              Regenerate
            </Button>
          </Group>

          <AIFollowUpSuggestions suggestions={result.follow_up_suggestions} />
        </Box>
      )}
    </Paper>
  );
}
