import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "."; // Matches your SMTP api import
import { notifications } from "@mantine/notifications";

export interface TApplication {
    id: number;
    code: string;
    uuid: string;
    app_name: string;
    app_title: string;
    app_email: string;
    app_phone: string;
    app_address: string;
    app_description: string;
    app_logo: string;
    app_favicon: string;
    company_id: number;
    company?: { id: number; company_name: string };
    created_at: string;
    updated_at: string;
}

const tag = "setting-application";

export const useGetAppList = (params: { page: number; search?: string }) =>
    useQuery({
        queryKey: [tag, params],
        queryFn: async () => {
            const res = await api.get(`/v1/${tag}/get`, { params });
            return res.data.data; // Returning the paginated data object
        },
    });

export const useAppCreateMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        // Payload is now FormData
        mutationFn: (formData: FormData) => 
            api.post(`/v1/${tag}/store`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: [tag] });
            notifications.show({ title: "Success", message: "Application Setting created", color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            notifications.show({
                title: "Error",
                message: error.response?.data?.message || "Failed to create setup",
                color: "red",
            });
        }
    });
};

export const useAppUpdateMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: ({ id, formData }: { id: number; formData: FormData }) => 
            api.post(`/v1/setting-application/update/${id}`, formData, {
                headers: { "Content-Type": "multipart/form-data" }
            }),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["setting-application"] });
            notifications.show({ title: "Updated", message: "Application Setting updated", color: "blue" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            notifications.show({
                title: "Update Failed",
                message: error.response?.data?.message || "Failed to update application",
                color: "red",
            });
        }
    });
};

export const useAppDeleteMutation = () => {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: (id: number) => api.delete(`/v1/${tag}/destroy/${id}`),
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: [tag] });
            notifications.show({ 
                title: "Deleted", 
                message: "Application Setting removed", 
                color: "red" 
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            notifications.show({
                title: "Delete Failed",
                message: error.response?.data?.message || "Failed to remove application",
                color: "red",
            });
        }
    });
};