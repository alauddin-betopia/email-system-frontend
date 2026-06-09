"use client";

import { Alert, Text, Button, Group } from "@mantine/core";
import { AiOutlineWarning, AiOutlineReload } from "react-icons/ai";

interface Props {
  message?: string;
  onRetry?: () => void;
  feature?: string;
}

export default function AIErrorDisplay({ message, onRetry, feature }: Props) {
  return (
    <Alert
      variant="light"
      color="red"
      radius="md"
      icon={<AiOutlineWarning size={20} />}
    >
      <Group justify="space-between" align="center">
        <Text size="sm" c="red.8">
          {message || `AI ${feature || "service"} is currently unavailable.`}
        </Text>
        {onRetry && (
          <Button
            variant="light"
            color="red"
            size="compact-sm"
            leftSection={<AiOutlineReload size={14} />}
            onClick={onRetry}
          >
            Retry
          </Button>
        )}
      </Group>
    </Alert>
  );
}
