import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import  api  from ".";
import { notifications } from "@mantine/notifications";

export type TBranch = {
    id: number;
    company_id: number;
    company?: {
        id: number;
        company_name: string;
    };
    code: string;
    uuid: string;
    name: string;
    address: string;
    created_at: string;
    updated_at: string;
};

interface BranchResponse {
    data: {
        data: TBranch[];
        total: number;
        per_page: number;
        current_page: number;
    };
    message: string;
    status: string;
}

// 1. Get List
export const useGetBranchList = (params: { page: number; search?: string; per_page?: number }) => {
    return useQuery({
        queryKey: ["branches", params],
        queryFn: async () => {
            const { data } = await api.get<BranchResponse>("/v1/branch/get", { params });
            return data.data;
        },
    });
};

// 2. Create
export const useBranchCreateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async (payload: any) => {
            const { data } = await api.post("/v1/branch/store", payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            notifications.show({ title: "Success", message: res.message, color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
            notifications.show({ title: "Error", message: err?.response?.data?.message || "Failed", color: "red" });
        }
    });
};

// 3. Update
export const useBranchUpdateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
            const { data } = await api.put(`/v1/branch/update/${id}`, payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            notifications.show({ title: "Updated", message: res.message, color: "green" });
        },
    });
};

// 4. Delete
export const useBranchDeleteMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/branch/destroy/${id}`);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["branches"] });
            notifications.show({ title: "Deleted", message: res.message, color: "green" });
        },
    });
};