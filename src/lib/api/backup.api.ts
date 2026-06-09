import api from ".";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface TBackup {
    id: number;
    company_id: number | null;
    created_by: number | null;
    name: string;
    file_path: string | null;
    file_size: number | null;
    type: "manual" | "scheduled";
    status: "pending" | "running" | "completed" | "failed";
    database_driver: string | null;
    database_name: string | null;
    started_at: string | null;
    completed_at: string | null;
    error_output: string | null;
    logs: string[] | null;
    created_at: string;
    updated_at: string;
}

export interface TBackupSchedule {
    id: number;
    company_id: number | null;
    created_by: number;
    frequency: "daily" | "weekly" | "monthly";
    day_of_week: number | null;
    day_of_month: number | null;
    time: string;
    timezone: string;
    is_active: boolean;
    last_run_at: string | null;
    next_run_at: string | null;
    retention_days: number;
    created_at: string;
    updated_at: string;
}

export const useGetBackups = (params: { page?: number; per_page?: number; search?: string }) => {
    return useQuery({
        queryKey: ["backups", params],
        queryFn: async () => {
            const { data } = await api.get("/v1/backup/get", { params });
            return data.data as { data: TBackup[]; total: number; per_page: number; current_page: number };
        },
        refetchInterval: (query) => {
            const d = query.state.data;
            if (!d) return false;
            return d.data?.some((b) => b.status === "pending" || b.status === "running") ? 3000 : false;
        },
    });
};

export const useGetBackupDetail = (id: number) => {
    return useQuery({
        queryKey: ["backup", id],
        queryFn: async () => {
            const { data } = await api.get(`/v1/backup/get/${id}`);
            return data.data as TBackup;
        },
        enabled: !!id,
    });
};

export const useTriggerManualBackup = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload?: { name?: string; company_id?: number }) => {
            const { data } = await api.post("/v1/backup/trigger", payload || {});
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["backups"] });
        },
    });
};

export const useDeleteBackup = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/backup/destroy/${id}`);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["backups"] });
        },
    });
};

export const useDownloadBackup = () => {
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.get(`/v1/backup/download/${id}`, {
                responseType: "blob",
            });
            const url = window.URL.createObjectURL(new Blob([data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `backup-${id}.sql.gz`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
            return data;
        },
    });
};

export const useGetBackupSchedule = () => {
    return useQuery({
        queryKey: ["backup-schedule"],
        queryFn: async () => {
            const { data } = await api.get("/v1/backup/schedule");
            return data.data as TBackupSchedule | null;
        },
    });
};

export const useUpdateBackupSchedule = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: {
            frequency: string;
            time: string;
            day_of_week?: number | null;
            day_of_month?: number | null;
            is_active?: boolean;
            retention_days?: number;
            timezone?: string;
        }) => {
            const { data } = await api.post("/v1/backup/schedule", payload);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["backup-schedule"] });
        },
    });
};
