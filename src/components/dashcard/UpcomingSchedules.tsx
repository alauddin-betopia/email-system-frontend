"use client";

import {
  Card,
  Text,
  Button,
  Stack,
  Center,
} from "@mantine/core";
import { IconCalendarX } from "@tabler/icons-react";
import { useRouter } from "next/navigation"; // Import the router

export default function UpcomingSchedules() {
  const router = useRouter(); // Initialize the router

  return (
    <Card
      radius="lg"
      className="w-full h-full flex flex-col"
    >
      {/* Title */}
      <Text fw={600} c="gray.7" mb="md">
        Upcoming
      </Text>

      {/* Empty State */}
      <Center className="flex-1">
        <Stack align="center" gap="sm">
          <IconCalendarX size={42} className="text-gray-500" />

          <Text size="sm" c="dimmed">
            No upcoming schedules
          </Text>

          <Button
            variant="gradient"
            radius="md"
            className="mt-4"
            // Use the router instance here
            onClick={() => router.push('/dashboard/campaign/scheduled')}
          >
            View All Schedules
          </Button>
        </Stack>
      </Center>
    </Card>
  );
}