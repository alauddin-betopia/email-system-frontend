import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import  api  from "."; 
import { notifications } from "@mantine/notifications";

export type TCompany = {
    id: number;
    uuid: string;
    code: string;
    company_name: string;
    company_address: string;
    company_logo: string | null;
    company_website: string;
    company_email: string;
    company_phone: string;
    description: string | null;
    created_at: string;
    updated_at: string;
};

interface CompanyResponse {
    data: {
        data: TCompany[];
        total: number;
        per_page: number;
        current_page: number;
    };
    message: string;
    status: string;
}

// 1. Fetch List
export const useGetCompanyList = (params: { page: number; search?: string; per_page?: number }) => {
    return useQuery({
        queryKey: ["companies", params],
        queryFn: async () => {
            const { data } = await api.get<CompanyResponse>("/v1/company/get", { params });
            return data.data; 
        },
    });
};

// 2. Create Mutation
export const useCompanyCreateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: Partial<TCompany>) => {
            const { data } = await api.post("/v1/company/store", payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["companies"] });
            notifications.show({ title: "Success", message: res.message || "Created", color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
            notifications.show({ title: "Error", message: err?.response?.data?.message || "Failed", color: "red" });
        }
    });
};

// 3. Update Mutation (PUT)
export const useCompanyUpdateMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, payload }: { id: number; payload: Partial<TCompany> }) => {
            const { data } = await api.put(`/v1/company/update/${id}`, payload);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["companies"] });
            notifications.show({ title: "Updated", message: res.message || "Company updated", color: "green" });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
            notifications.show({ title: "Update Failed", message: err?.response?.data?.message || "Error", color: "red" });
        }
    });
};

// 4. Delete Mutation
export const useCompanyDeleteMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            const { data } = await api.delete(`/v1/company/destroy/${id}`);
            return data;
        },
        onSuccess: (res) => {
            queryClient.invalidateQueries({ queryKey: ["companies"] });
            notifications.show({ title: "Deleted", message: res.message || "Removed", color: "green" });
        },
    });
};