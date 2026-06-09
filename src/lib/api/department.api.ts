import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from ".";
import { notifications } from "@mantine/notifications";

export type TDepartment = {
    id: number;
    company_id: number;
    company?: {
        id: number;
        company_name: string;
    };
    branch_id: number;
    code: string;
    uuid: string;
    name: string;
    branch?: {
    name: string;
  };
    description: string;
    created_at: string;
    updated_at: string;
};

interface DepartmentResponse {
    data: {
        data: TDepartment[];
        total: number;
        per_page: number;
        current_page: number;
    };
    message: string;
    status: string;
}

// 1. Get List
export const useGetDepartmentList = (params: { page: number; search?: string; per_page?: number }) => {
    return useQuery({
        queryKey: ["departments", params],
        queryFn: async () => {
            const { data } = await api.get<DepartmentResponse>("/v1/department/get", { params });
            return data.data;
        },
    });
};

// 2. Create
export const useDepartmentCreateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (payload: any) => {
            const { data } = await api.post("/v1/department/store", payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["departments"] });
            notifications.show({ title: "Success", message: res.message, color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
            notifications.show({ title: "Error", message: err?.response?.data?.message || "Failed", color: "red" });
        }
    });
};

// 3. Update
export const useDepartmentUpdateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
            const { data } = await api.put(`/v1/department/update/${id}`, payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["departments"] });
            notifications.show({ title: "Updated", message: res.message, color: "green" });
        },
    });
};

// 4. Delete
export const useDepartmentDeleteMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/department/destroy/${id}`);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["departments"] });
            notifications.show({ title: "Deleted", message: res.message, color: "green" });
        },
    });
};