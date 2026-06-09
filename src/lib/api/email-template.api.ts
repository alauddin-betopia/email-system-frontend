import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from ".";
import { notifications } from "@mantine/notifications";

export type TEmailTemplate = {
    id: number;
    uuid: string;
    code: string;
    name: string;
    body: string;
    company_id: number;
    created_at: string;
    updated_at: string;
    email_default_header_status: boolean;
    email_default_footer_status: boolean;
};

export type TVersion = {
    id: number;
    email_template_id: number;
    name: string;
    body: string;
    company_id: number | null;
    created_by: number | null;
    note: string | null;
    restored_at: string | null;
    restored_count: number;
    created_at: string;
    updated_at: string;
    creator?: { id: number; name: string };
};

// Laravel wraps all responses in { data: ..., message, status }.
// Paginated responses nest Laravel's paginator inside: { data: { data: T[], total, current_page, ... } }.
// These hooks unwrap to the inner payload so callers don't handle the wrapper.

interface EmailListResponse {
    data: {
        data: TEmailTemplate[];
        total: number;
        current_page: number;
        last_page: number;
        per_page: number;
    };
    message: string;
    status: string;
}

// Returns { data: TEmailTemplate[], total, current_page, last_page, per_page }
export const useGetEmailTemplates = (params: { page: number; search?: string, per_page?: number }) => {
    return useQuery({
        queryKey: ["email-templates", params],
        queryFn: async () => {
            const { data } = await api.get<EmailListResponse>("/v1/email-template/get", { params });
            return data.data;
        },
    });
};

// Returns TEmailTemplate
export const useGetEmailTemplateById = (id: string | null) => {
    return useQuery({
        queryKey: ["email-template", id],
        queryFn: async () => {
            const { data } = await api.get<{ data: TEmailTemplate; message: string; status: string }>(`/v1/email-template/get/${id}`);
            return data.data;
        },
        enabled: !!id,
    });
};

// Create
export const useEmailCreateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (payload: any) => {
            const { data } = await api.post("/v1/email-template/store", payload);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["email-templates"] });
            notifications.show({ title: "Success", message: "Template created", color: "green" });
        },
    });
};

// Update
export const useEmailUpdateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
            const { data } = await api.put(`/v1/email-template/update/${id}`, payload);
            return data;
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["email-templates"] });
            queryClient.invalidateQueries({ queryKey: ["email-template", String(variables.id)] });
            notifications.show({ title: "Updated", message: "Template updated", color: "green" });
        },
    });
};

// --- Version hooks ---

interface VersionsListResponse {
    data: {
        data: TVersion[];
        total: number;
        current_page: number;
        last_page: number;
        per_page: number;
    };
    current_version_id: number | null;
    message: string;
    status: string;
}

export const useGetTemplateVersions = (templateId: number | null, page: number = 1) => {
    return useQuery({
        queryKey: ["template-versions", templateId, page],
        queryFn: async () => {
            const { data } = await api.get<VersionsListResponse>(`/v1/email-template/${templateId}/versions`, {
                params: { page, per_page: 20 },
            });
            return { ...data.data, current_version_id: data.current_version_id };
        },
        enabled: !!templateId,
    });
};

export const useGetTemplateVersionById = (templateId: number | null, versionId: number | null) => {
    return useQuery({
        queryKey: ["template-version", templateId, versionId],
        queryFn: async () => {
            const { data } = await api.get<{ data: TVersion; message: string; status: string }>(
                `/v1/email-template/${templateId}/versions/${versionId}`
            );
            return data.data;
        },
        enabled: !!templateId && !!versionId,
    });
};

export const useRestoreTemplateVersion = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ templateId, versionId }: { templateId: number; versionId: number }) => {
            const { data } = await api.post(`/v1/email-template/${templateId}/versions/${versionId}/restore`);
            return data;
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["email-template", String(variables.templateId)] });
            queryClient.invalidateQueries({ queryKey: ["template-versions", variables.templateId] });
            notifications.show({ title: "Restored", message: "Template version restored", color: "green" });
        },
    });
};

export const useDeleteTemplateVersion = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ templateId, versionId }: { templateId: number; versionId: number }) => {
            const { data } = await api.delete(`/v1/email-template/${templateId}/versions/${versionId}`);
            return data;
        },
        onSuccess: (_data, variables) => {
            queryClient.invalidateQueries({ queryKey: ["template-versions", variables.templateId] });
            notifications.show({ title: "Version Deleted", message: `Version #${variables.versionId} removed.`, color: "green" });
        },
    });
};

export const useDeleteTemplateVersionHistory = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (templateId: number) => {
            const { data } = await api.delete(`/v1/email-template/${templateId}/versions`);
            return data;
        },
        onSuccess: (_data, templateId) => {
            queryClient.invalidateQueries({ queryKey: ["template-versions", templateId] });
            notifications.show({ title: "History Deleted", message: "Old versions removed. Current version preserved.", color: "green" });
        },
    });
};

// Delete
export const useEmailDeleteMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/email-template/destroy/${id}`);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["email-templates"] });
            notifications.show({ title: "Deleted", message: "Template removed", color: "green" });
        },
    });
};