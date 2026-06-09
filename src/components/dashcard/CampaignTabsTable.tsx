
"use client";
import { Tabs, Table, Badge, Text, Group, Button, Box, Paper } from "@mantine/core";
import { useRouter } from "next/navigation";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function CampaignTabsTable({ campaigns = [] }: { campaigns: any[] }) {
  const drafts = campaigns.filter(c => c.status === 'draft');
  const scheduled = campaigns.filter(c => c.status === 'scheduled');
  const completed = campaigns.filter(c => c.status === 'completed');

  return (
    <Paper radius="lg" className="w-full">
      <Tabs defaultValue="completed" color="indigo">
        <Tabs.List>
          <Tabs.Tab value="drafts">
            <Group gap={6}>Drafts <Badge size="sm" variant="light">{drafts.length}</Badge></Group>
          </Tabs.Tab>
          <Tabs.Tab value="scheduled">
            <Group gap={6}>Scheduled <Badge size="sm" variant="light">{scheduled.length}</Badge></Group>
          </Tabs.Tab>
          <Tabs.Tab value="completed">
            <Group gap={6}>Completed <Badge size="sm" variant="light">{completed.length}</Badge></Group>
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="drafts" pt="md">
          {drafts.length > 0 ? <CampaignTable rows={drafts} status="draft" /> : <EmptyState />}
        </Tabs.Panel>
        <Tabs.Panel value="scheduled" pt="md">
          {scheduled.length > 0 ? <CampaignTable rows={scheduled} status="scheduled" /> : <EmptyState />}
        </Tabs.Panel>
        <Tabs.Panel value="completed" pt="md">
          {completed.length > 0 ? <CampaignTable rows={completed} status="completed" /> : <EmptyState />}
        </Tabs.Panel>
      </Tabs>
    </Paper>
  );
}

// Updated CampaignTable with dynamic redirect and length check
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function CampaignTable({ rows, status }: { rows: any[], status: 'draft' | 'scheduled' | 'completed' }) {
  const router = useRouter();

  // Logic: Only show first 4 items in this dashboard preview
  const displayRows = rows.slice(0, 4);
  const hasMore = rows.length > 3;

  // Dynamic link based on status
  const redirectPath = `/dashboard/campaign/${status}`;

  return (
    <Box>
      <Table highlightOnHover>
        <Table.Thead>
          <Table.Tr>
            <Table.Th>NAME</Table.Th>
            <Table.Th>STATUS</Table.Th>
            <Table.Th>DATE</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {displayRows.map((row) => (
            <Table.Tr key={row.id}>
              <Table.Td><Text size="sm" fw={500}>{row.name}</Text></Table.Td>
              <Table.Td>
                <Badge 
                  size="sm" 
                  variant="dot"
                  color={row.status === 'completed' ? 'green' : row.status === 'scheduled' ? 'blue' : 'gray'}
                >
                  {row.status}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Text size="xs" c="dimmed">
                   {row.created_at ? new Date(row.created_at).toLocaleDateString() : 'N/A'}
                </Text>
              </Table.Td>
            </Table.Tr>
          ))}
        </Table.Tbody>
      </Table>

      {/* Footer - Only shows if more than 4 items */}
      {hasMore && (
        <Group justify="center" mt="md">
          <Button 
            variant="subtle" 
            color="indigo"
            radius="md" 
            size="compact-sm"
            onClick={() => router.push(redirectPath)}
          >
            View All {status} Campaigns →
          </Button>
        </Group>
      )}
    </Box>
  );
}

function EmptyState() {
  return (
    <Box className="py-10 text-center border border-dashed rounded-lg mt-2">
      <Text c="dimmed" size="sm">No campaigns found in this category</Text>
    </Box>
  );
}