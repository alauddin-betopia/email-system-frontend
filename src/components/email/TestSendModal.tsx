"use client";

import React from "react";
import { Modal, Button, TextInput, Group, Text, Notification } from "@mantine/core";
import { notifications } from '@mantine/notifications';
import { useTestSend } from "@/lib/api/email.api";

export default function TestSendModal({ opened, onClose, templateId, emailId, vars, html }:
  { opened: boolean; onClose: () => void; templateId?: number; emailId?: number; vars?: any; html?: string }) {
  const [recipient, setRecipient] = React.useState("");
  const [confirmed, setConfirmed] = React.useState(false);
  const testSend = useTestSend();

  const handleSend = () => {
    if (!recipient || !recipient.includes('@')) {
      notifications.show({ title: 'Invalid recipient', message: 'Please enter a valid email address', color: 'red' });
      return;
    }

    const sendingTo = recipient;
    testSend.mutate({ recipient, template_id: templateId, email_id: emailId, vars, html, confirm: true }, {
      onSuccess: () => {
        setRecipient("");
        onClose();
        notifications.show({ title: 'Test email queued', message: `Test email queued to ${sendingTo}`, color: 'green' });
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.message || err?.message || 'Send failed';
        notifications.show({ title: 'Send failed', message: String(msg), color: 'red' });
      }
    });
  };

  return (
    <Modal opened={opened} onClose={onClose} title="Send Test Email" size="md">
      <TextInput label="Recipient" placeholder="tester@example.com" value={recipient} onChange={(e) => setRecipient(e.target.value)} />
      <Group position="apart" mt="md">
        <Button variant="default" onClick={onClose}>Cancel</Button>
        <Button color="indigo" onClick={handleSend} loading={testSend.isLoading}>Send Test</Button>
      </Group>
      {testSend.error && <Notification color="red" mt="md">{(testSend.error as any)?.response?.data?.message || 'Send failed'}</Notification>}
    </Modal>
  );
}
