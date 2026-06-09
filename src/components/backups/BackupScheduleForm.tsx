"use client";

import { Button, Flex, NumberInput, Paper, Select, Text, TextInput, Switch } from "@mantine/core";
import { useThemeStore } from "@/store/theme-store";
import { useUpdateBackupSchedule, TBackupSchedule } from "@/lib/api/backup.api";
import { notifications } from "@mantine/notifications";
import { useState, useEffect } from "react";

interface Props {
    schedule: TBackupSchedule | null | undefined;
}

const retentionOptions = [
    { value: "1", label: "1 Day" },
    { value: "7", label: "7 Days" },
    { value: "30", label: "30 Days" },
    { value: "90", label: "3 Months" },
    { value: "180", label: "6 Months" },
    { value: "365", label: "12 Months" },
];

const timezoneOptions = [
    { value: "UTC", label: "UTC (UTC+0)" },
    { value: "America/New_York", label: "New York (EST/EDT)" },
    { value: "America/Chicago", label: "Chicago (CST/CDT)" },
    { value: "America/Denver", label: "Denver (MST/MDT)" },
    { value: "America/Los_Angeles", label: "Los Angeles (PST/PDT)" },
    { value: "America/Anchorage", label: "Alaska (AKST/AKDT)" },
    { value: "Pacific/Honolulu", label: "Hawaii (HST)" },
    { value: "America/Phoenix", label: "Phoenix (MST)" },
    { value: "America/Toronto", label: "Toronto (EST/EDT)" },
    { value: "America/Vancouver", label: "Vancouver (PST/PDT)" },
    { value: "America/Mexico_City", label: "Mexico City (CST)" },
    { value: "America/Sao_Paulo", label: "Brasilia (BRT)" },
    { value: "America/Argentina/Buenos_Aires", label: "Buenos Aires (ART)" },
    { value: "Europe/London", label: "London (GMT/BST)" },
    { value: "Europe/Paris", label: "Paris (CET/CEST)" },
    { value: "Europe/Berlin", label: "Berlin (CET/CEST)" },
    { value: "Europe/Madrid", label: "Madrid (CET/CEST)" },
    { value: "Europe/Rome", label: "Rome (CET/CEST)" },
    { value: "Europe/Amsterdam", label: "Amsterdam (CET/CEST)" },
    { value: "Europe/Stockholm", label: "Stockholm (CET/CEST)" },
    { value: "Europe/Moscow", label: "Moscow (MSK)" },
    { value: "Europe/Istanbul", label: "Istanbul (TRT)" },
    { value: "Asia/Dubai", label: "Dubai (GST)" },
    { value: "Asia/Karachi", label: "Karachi (PKT)" },
    { value: "Asia/Kolkata", label: "India (IST)" },
    { value: "Asia/Dhaka", label: "Bangladesh (BST)" },
    { value: "Asia/Bangkok", label: "Bangkok (ICT)" },
    { value: "Asia/Singapore", label: "Singapore (SGT)" },
    { value: "Asia/Hong_Kong", label: "Hong Kong (HKT)" },
    { value: "Asia/Shanghai", label: "Beijing (CST)" },
    { value: "Asia/Tokyo", label: "Tokyo (JST)" },
    { value: "Asia/Seoul", label: "Seoul (KST)" },
    { value: "Australia/Sydney", label: "Sydney (AEST/AEDT)" },
    { value: "Australia/Melbourne", label: "Melbourne (AEST/AEDT)" },
    { value: "Australia/Perth", label: "Perth (AWST)" },
    { value: "Pacific/Auckland", label: "Auckland (NZST/NZDT)" },
    { value: "Pacific/Fiji", label: "Fiji (FJT)" },
];

export default function BackupScheduleForm({ schedule }: Props) {
    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";

    const [frequency, setFrequency] = useState("daily");
    const [time, setTime] = useState("02:00");
    const [dayOfWeek, setDayOfWeek] = useState("");
    const [dayOfMonth, setDayOfMonth] = useState<number | null>(null);
    const [retentionDays, setRetentionDays] = useState("30");
    const [isActive, setIsActive] = useState(true);
    const [timezone, setTimezone] = useState("UTC");

    const updateMutation = useUpdateBackupSchedule();

    useEffect(() => {
        if (schedule) {
            setFrequency(schedule.frequency);
            setTime(schedule.time);
            setDayOfWeek(schedule.day_of_week?.toString() ?? "");
            setDayOfMonth(schedule.day_of_month ?? null);
            setRetentionDays(schedule.retention_days.toString());
            setIsActive(schedule.is_active);
            setTimezone(schedule.timezone || "UTC");
        }
    }, [schedule]);

    const handleSave = () => {
        const payload: Record<string, unknown> = {
            frequency,
            time,
            timezone,
            is_active: isActive,
            retention_days: parseInt(retentionDays),
        };

        if (frequency === "weekly") {
            payload.day_of_week = dayOfWeek ? parseInt(dayOfWeek) : null;
        } else if (frequency === "monthly") {
            payload.day_of_month = dayOfMonth;
        }

        updateMutation.mutate(payload as any, {
            onSuccess: () => {
                notifications.show({ title: "Schedule Saved", message: "Backup schedule has been updated", color: "green" });
            },
            onError: () => {
                notifications.show({ title: "Error", message: "Failed to save schedule", color: "red" });
            },
        });
    };

    return (
        <Paper unstyled className={`p-5 border rounded-lg ${isDark ? "bg-[#1A1B1E] border-gray-800" : "bg-white border-gray-200"}`}>
            <Text size="lg" fw={700} mb="md">Schedule Configuration</Text>

            <Flex gap="md" wrap="wrap" align="flex-end">
                <Select
                    label="Frequency"
                    data={[
                        { value: "daily", label: "Daily" },
                        { value: "weekly", label: "Weekly" },
                        { value: "monthly", label: "Monthly" },
                    ]}
                    value={frequency}
                    onChange={(v) => setFrequency(v || "daily")}
                    className="w-40"
                />

                <TextInput
                    label="Time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.currentTarget.value)}
                    className="w-32"
                />

                {frequency === "weekly" && (
                    <Select
                        label="Day of Week"
                        data={[
                            { value: "0", label: "Sunday" },
                            { value: "1", label: "Monday" },
                            { value: "2", label: "Tuesday" },
                            { value: "3", label: "Wednesday" },
                            { value: "4", label: "Thursday" },
                            { value: "5", label: "Friday" },
                            { value: "6", label: "Saturday" },
                        ]}
                        value={dayOfWeek || null}
                        onChange={(v) => setDayOfWeek(v || "")}
                        className="w-40"
                    />
                )}

                {frequency === "monthly" && (
                    <NumberInput
                        label="Day of Month"
                        min={1}
                        max={31}
                        value={dayOfMonth ?? undefined}
                        onChange={(v) => setDayOfMonth(typeof v === "string" ? parseInt(v) : v)}
                        className="w-32"
                    />
                )}

                <Select
                    label="Retention"
                    data={retentionOptions}
                    value={retentionDays}
                    onChange={(v) => setRetentionDays(v || "30")}
                    className="w-32"
                />

                <Select
                    label="Timezone"
                    data={timezoneOptions}
                    value={timezone}
                    onChange={(v) => setTimezone(v || "UTC")}
                    searchable
                    className="w-48"
                />

                <Switch
                    label="Active"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.currentTarget.checked)}
                    mt="md"
                />

                <Button
                    loading={updateMutation.isPending}
                    onClick={handleSave}
                    bg="#5F61E6"
                    mt="md"
                >
                    Save Schedule
                </Button>
            </Flex>

            {schedule?.next_run_at && (
                <Text size="sm" c="dimmed" mt="md">
                    Next run: {new Date(schedule.next_run_at).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", timeZoneName: "short" })} (saved in {schedule.timezone || "UTC"})
                </Text>
            )}
        </Paper>
    );
}
