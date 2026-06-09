"use client";

import { Group, Chip, Text } from "@mantine/core";

interface Props {
  suggestions: string[];
}

export default function AIFollowUpSuggestions({ suggestions }: Props) {
  if (!suggestions.length) return null;

  return (
    <>
      <Text size="xs" fw={600} c="dimmed" mt="sm">
        Follow-up suggestions:
      </Text>
      <Group gap="xs" mt={4}>
        {suggestions.map((s, i) => (
          <Chip key={i} checked={false} variant="outline" size="xs" color="blue">
            {s}
          </Chip>
        ))}
      </Group>
    </>
  );
}
