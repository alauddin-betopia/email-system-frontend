import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from ".";
import { notifications } from "@mantine/notifications";

export interface TSMTP {
    id: number;
    uuid: string;
    code: string;
    mail_mailer: string;
    mail_host: string;
    mail_port: number;
    mail_username: string;
    mail_password?: string;
    mail_encryption: string;
    mail_from_address: string;
    mail_from_name: string;
    company_id: number;
    company?: { id: number; company_name: string };
    created_at: string;
    updated_at: string;
}

const tag = "setting-smtp";

export const useGetSMTPList = (params: { page: number; search?: string }) =>
    useQuery({
        queryKey: [tag, params],
        queryFn: async () => {
            const res = await api.get(`/v1/${tag}/get`, { params });
            return res.data.data; // Returning the paginated data object
        },
    });

export const useSMTPCreateMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: (payload: any) => api.post(`/v1/${tag}/store`, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: [tag] });
            notifications.show({ title: "Success", message: "SMTP Setting created", color: "green" });
        },
    });
};

export const useSMTPUpdateMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: ({ id, payload }: { id: number; payload: any }) => 
            api.patch(`/v1/${tag}/update/${id}`, payload),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: [tag] });
            notifications.show({ title: "Updated", message: "SMTP Setting updated", color: "blue" });
        },
    });
};

export const useSMTPDeleteMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => api.delete(`/v1/${tag}/destroy/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: [tag] });
            notifications.show({ title: "Deleted", message: "SMTP Setting removed", color: "red" });
        },
    });
};