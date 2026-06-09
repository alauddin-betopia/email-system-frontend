"use client";

import React from "react";
import { Button, Paper, Text, Stack, Badge } from "@mantine/core";
import { useSpamCheck } from "@/lib/api/email.api";

export default function SpamCheckPanel({ templateId, emailId, html, vars }:
  { templateId?: number; emailId?: number; html?: string; vars?: any }) {
  const spam = useSpamCheck();

  const runCheck = () => {
    spam.mutate({ html, template_id: templateId, email_id: emailId, vars });
  };

  return (
    <Paper withBorder p="md">
      <Stack>
        <Button onClick={runCheck} loading={spam.isLoading}>Run Spam Check</Button>
        {spam.data && (
          <div>
            <Badge color={spam.data.verdict === 'pass' ? 'green' : 'red'}>{spam.data.verdict.toUpperCase()}</Badge>
            <Text mt="xs">Score: {spam.data.score}</Text>
            {Array.isArray(spam.data.suggestions) && spam.data.suggestions.length > 0 && (
              <div style={{ marginTop: 8 }}>
                <Text weight={700}>Suggestions</Text>
                <ul>
                  {spam.data.suggestions.map((s: string, i: number) => (<li key={i}><Text size="sm">{s}</Text></li>))}
                </ul>
              </div>
            )}
          </div>
        )}
      </Stack>
    </Paper>
  );
}
