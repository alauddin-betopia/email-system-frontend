"use client";

import React from "react";
import JoditWrapper from '@/components/ui/JoditWrapper';
import { Modal, Loader, Text, Paper } from "@mantine/core";
import { usePreviewEmail } from "@/lib/api/email.api";

export default function EmailPreviewPanel({ opened, onClose, templateId, emailId, vars, html, subject }:
  { opened: boolean; onClose: () => void; templateId?: number; emailId?: number; vars?: any; html?: string; subject?: string }) {
  const preview = usePreviewEmail();

  React.useEffect(() => {
    if (opened && !html) {
      preview.mutate({ template_id: templateId, email_id: emailId, vars, html });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened]);

  const isLoading = preview.isLoading && !html;
  const dataHtml = html ?? preview.data?.html;
  const dataSubject = subject ?? preview.data?.subject;

  return (
    <Modal opened={opened} onClose={onClose} title="Email Preview" size="xl">
      {isLoading ? (
        <Loader />
      ) : dataHtml ? (
        <div>
          <Text weight={700} mb="xs">{dataSubject}</Text>
            <Paper withBorder p="md" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <div style={{ minHeight: 320 }}>
                <JoditWrapper
                  value={dataHtml}
                  config={{
                    readonly: true,
                    toolbar: false,
                    height: 420,
                    toolbarAdaptive: false,
                  }}
                />
              </div>
            </Paper>
        </div>
      ) : (
        <Text color="dimmed">No preview available.</Text>
      )}
    </Modal>
  );
}
