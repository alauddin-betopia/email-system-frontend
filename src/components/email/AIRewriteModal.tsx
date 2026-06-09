"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import { Modal, Stack, Text, Button, Select, Group, Paper, Loader, CopyButton, ActionIcon, Tooltip } from "@mantine/core";
import { AiOutlineReload, AiOutlineCheck, AiOutlineCopy } from "react-icons/ai";
import { useRewriteText, ReplyTone, RewriteAction } from "@/lib/api/ai.api";
import AIErrorDisplay from "./AIErrorDisplay";

const JoditEditor = dynamic(() => import('jodit-react'), {
  ssr: false,
  loading: () => <Paper withBorder p="sm" radius="sm" bg="gray.0" style={{ minHeight: 100 }}><Loader size="sm" /></Paper>,
});

interface Props {
  opened: boolean;
  onClose: () => void;
  text: string;
  onApply: (rewrittenText: string) => void;
}

export default function AIRewriteModal({ opened, onClose, text, onApply }: Props) {
  const [tone, setTone] = useState<ReplyTone>("professional");
  const [action, setAction] = useState<RewriteAction>("rewrite");
  const snapshotRef = useRef(text);
  const rewrite = useRewriteText();
  const rewriteError = rewrite.error
    ? (rewrite.error as any)?.response?.data?.message || (rewrite.error as any)?.message
    : null;

  useEffect(() => {
    if (opened) {
      snapshotRef.current = text;
      rewrite.reset();
    }
  }, [opened]);

  const handleRewrite = () => {
    const snapshot = snapshotRef.current;
    if (snapshot.trim().length >= 3) {
      rewrite.mutate({ text: snapshot, tone, action });
    }
  };

  const readonlyConfig = useMemo(() => ({
    readonly: true,
    height: 200,
    toolbar: false,
    showCharsCounter: false,
    showWordsCounter: false,
    showXPathInStatusbar: false,
  }), []);

  const actionLabels: Record<RewriteAction, string> = {
    rewrite: "Rewrite professionally",
    improve_grammar: "Improve grammar",
    change_tone: "Change tone",
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={<Text fw={700}>AI Rewrite</Text>}
      size="lg"
      centered
    >
      <Stack gap="md">
        <Text size="sm" c="dimmed">Original text:</Text>
        <Paper withBorder p="sm" radius="sm" bg="gray.0" style={{ height: 200, overflow: "hidden" }}>
          <JoditEditor
            value={snapshotRef.current}
            config={readonlyConfig}
          />
        </Paper>

        <Group grow>
          <Select
            label="Action"
            value={action}
            onChange={(val) => setAction(val as RewriteAction)}
            data={Object.entries(actionLabels).map(([value, label]) => ({ value, label }))}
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
        </Group>

        <Button
          color="yellow"
          leftSection={rewrite.isPending ? <Loader size="xs" /> : <AiOutlineReload size={14} />}
          onClick={handleRewrite}
          loading={rewrite.isPending}
          disabled={!snapshotRef.current || snapshotRef.current.trim().length < 3}
        >
          {rewrite.isPending ? "Rewriting..." : "Rewrite with AI"}
        </Button>
        {rewriteError && (
          <AIErrorDisplay message={rewriteError} onRetry={handleRewrite} feature="rewrite" />
        )}

        {rewrite.data && (
          <>
            <Text size="sm" fw={600}>Rewritten:</Text>
            <Paper withBorder p="sm" radius="sm" bg="white" pos="relative" style={{ height: 300, overflow: "hidden" }}>
              <Group justify="flex-end" pos="absolute" top={8} right={8} style={{ zIndex: 1 }}>
                <CopyButton value={rewrite.data.rewritten_text}>
                  {({ copied, copy }) => (
                    <Tooltip label={copied ? "Copied" : "Copy"}>
                      <ActionIcon variant="subtle" color={copied ? "teal" : "gray"} onClick={copy} size="sm">
                        {copied ? <AiOutlineCheck size={14} /> : <AiOutlineCopy size={14} />}
                      </ActionIcon>
                    </Tooltip>
                  )}
                </CopyButton>
              </Group>
              <JoditEditor
                value={rewrite.data.rewritten_text}
                config={readonlyConfig}
              />
            </Paper>

            <Group justify="flex-end">
              <Button variant="outline" color="gray" onClick={onClose}>Cancel</Button>
              <Button color="yellow" onClick={() => { onApply(rewrite.data!.rewritten_text); onClose(); }}>
                Apply
              </Button>
            </Group>
          </>
        )}
      </Stack>
    </Modal>
  );
}
