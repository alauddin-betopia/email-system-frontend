import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from ".";
import { notifications } from "@mantine/notifications";

export type TDesignation = {
    id: number;
    company_id: number;
    company?: {
        id: number;
        company_name: string;
    };
    department?: {
        branch?: {
            name: string;
        };
        name: string;
    }
    code: string;
    uuid: string;
    name: string;
    description: string;
    department_id: number;
    branch_id: number;
    // department?: {
    //     name: string;
    // };
    branch?: {
        name: string;
    };
    created_at: string;
    updated_at: string;
};

interface DesignationResponse {
    data: {
        data: TDesignation[];
        total: number;
        current_page: number;
    };
    message: string;
    status: string;
}

export const useGetDesignationList = (params: { page: number; search?: string }) => {
    return useQuery({
        queryKey: ["designations", params],
        queryFn: async () => {
            const { data } = await api.get<DesignationResponse>("/v1/designation/get", { params });
            return data.data;
        },
    });
};

export const useDesignationCreateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (payload: any) => {
            const { data } = await api.post("/v1/designation/store", payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["designations"] });
            notifications.show({ title: "Success", message: res.message, color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
            notifications.show({ title: "Error", message: err?.response?.data?.message || "Failed", color: "red" });
        }
    });
};

export const useDesignationUpdateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
            // Note: Changed from /department/update to /designation/update
            const { data } = await api.put(`/v1/designation/update/${id}`, payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["designations"] });
            notifications.show({ title: "Updated", message: res.message, color: "green" });
        },
    });
};

export const useDesignationDeleteMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/designation/destroy/${id}`);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["designations"] });
            notifications.show({ title: "Deleted", message: res.message, color: "green" });
        },
    });
};