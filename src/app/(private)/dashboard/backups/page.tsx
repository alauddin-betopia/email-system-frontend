"use client";

import { Stack } from "@mantine/core";
import { useRBAC } from "@/hooks/useRBAC";
import { useGetBackupSchedule } from "@/lib/api/backup.api";
import BackupScheduleForm from "@/components/backups/BackupScheduleForm";
import BackupHistoryTable from "@/components/backups/BackupHistoryTable";

export default function DatabaseBackupsPage() {
    const { hasPermissions, hasRole } = useRBAC();
    const { data: schedule } = useGetBackupSchedule();

    return (
        <Stack gap="lg" mt="md">
            {hasPermissions(["backup-schedule-manage"]) && (
                <BackupScheduleForm schedule={schedule} />
            )}

            {hasPermissions(["backup-view"]) && (
                <BackupHistoryTable />
            )}
        </Stack>
    );
}
