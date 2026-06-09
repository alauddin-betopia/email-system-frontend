"use client";
import { Card, Group, Text, Divider, RingProgress, Box } from "@mantine/core";

interface Props {
  performance: { total: number; sent: number; pending: number; failed: number; delivery_rate: number };
}

export default function MailingPerformance({ performance }: Props) {
  return (
    <Card radius="lg" className="w-full h-full flex flex-col">
      <Text fw={600} color="gray.7">Mailing Performance</Text>
      <Text size="sm" c="dimmed" mb="lg">Statistics based on total recipients</Text>

      <Group justify="space-between" mb="lg">
        <Stat label="RECIPIENTS" value={performance.total.toString()} />
        <Divider orientation="vertical" />
        <Stat label="SENT" value={performance.sent.toString()} color="green" />
        <Divider orientation="vertical" />
        <Stat label="PENDING" value={performance.pending.toString()} color="yellow" />
        <Divider orientation="vertical" />
        <Stat label="FAILED" value={performance.failed.toString()} color="red" />
      </Group>

      <Box className="mt-auto rounded-md bg-gray-100 p-2">
        <Group gap="md">
          <RingProgress
            size={80}
            thickness={6}
            sections={[{ value: performance.delivery_rate, color: "lime" }]}
            label={
              <Text size="xs" color="gray.7" fw={600} ta="center">
                {performance.delivery_rate}%
              </Text>
            }
          />
          <Box>
            <Text fw={600} color="gray.7">Overall Delivery Success Rate</Text>
            <Text size="sm" c="dimmed">Successful transmissions across all active campaigns.</Text>
          </Box>
        </Group>
      </Box>
    </Card>
  );
}

/* ========================= */
/* Stat Component */
/* ========================= */

function Stat({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <Box className="min-w-[80px] text-center">
      <Text size="xs" fw={600} c="dimmed">
        {label}
      </Text>
      <Text fw={700} size="xl" c={color ? color : "gray.7"}>
        {value}
      </Text>
    </Box>
  );
}