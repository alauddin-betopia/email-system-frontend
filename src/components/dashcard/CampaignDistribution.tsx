"use client";
import { Card, Group, Text, Box } from "@mantine/core";
import { IconEdit, IconCalendarEvent, IconCircleCheck, IconUsers } from "@tabler/icons-react";

interface Props {
  status: { draft: number; scheduled: number; completed: number };
  groupsCount?: number;
}

export default function CampaignDistribution({ status, groupsCount = 0 }: Props) {
  return (
    <Card radius="md" className="w-full h-full flex flex-col">
      <Text fw={600} mb="md" color="gray.7">Campaign Distribution</Text>

      <Box className="flex-1 space-y-4 mb-2">
        <Row
          icon={<IconEdit size={18} className="text-cyan-500" />}
          bg="bg-cyan-100"
          title="Drafts"
          subtitle="Awaiting setup"
          value={status.draft}
        />
        <Row
          icon={<IconCalendarEvent size={18} className="text-orange-500" />}
          bg="bg-orange-100"
          title="Scheduled"
          subtitle="In queue"
          value={status.scheduled}
        />
        <Row
          icon={<IconCircleCheck size={18} className="text-green-500" />}
          bg="bg-green-100"
          title="Completed"
          subtitle="Successfully run"
          value={status.completed}
        />
      </Box>

      <Box className="mt-auto rounded-md bg-indigo-100 p-2">
        <Group gap="sm">
          <Box className="rounded-md bg-indigo-200 p-2">
            <IconUsers size={22} className="text-indigo-600" />
          </Box>
          <Box>
            <Text size="sm" fw={600} color="indigo.6">Contact Groups</Text>
            <Text fw={700} size="lg" color="indigo.6">{groupsCount} Active</Text>
          </Box>
        </Group>
      </Box>
    </Card>
  );
}

function Row({
  icon,
  bg,
  title,
  subtitle,
  value,
}: {
  icon: React.ReactNode;
  bg: string;
  title: string;
  subtitle: string;
  value: number;
}) {
  return (
    <Group justify="space-between" align="center">
      <Group gap="md">
        <Box className={`rounded-md p-2 ${bg}`}>{icon}</Box>
        <Box>
          <Text fw={600} size="sm" color="gray.7">{title}</Text>
          <Text size="xs" c="dimmed">
            {subtitle}
          </Text>
        </Box>
      </Group>
      <Text fw={600} c="dimmed">
        {value}
      </Text>
    </Group>
  );
}
