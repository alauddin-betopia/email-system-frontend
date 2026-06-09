import { qc } from "@/components/providers/query-provider";
import { User, UserCreate } from "@/types/user";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from ".";

const tag = `users`;

export const useGetSingleUser = (id: string | number | undefined) =>
    useQuery({
        queryKey: ["user-single", id],
        queryFn: async () => {
            const response = await api.get<{ data: User }>(`/v1/${tag}/get/${id}`);
            return response.data.data;
        },
        enabled: !!id, // Only run if id exists
    });

export const useGetUserList = () =>
    useQuery({
        queryKey: ["user-list"],
        queryFn: async () => {
            // Updated to match GET {{ADMIN}}/users/get
            const response = await api.get<{ data: User[] }>(`/v1/${tag}/get`);
            return response.data;
        },
    });

export const useUserUpdateMutation = () => {
    return useMutation({
        mutationKey: ["user-update"],
        mutationFn: (payload: {
            id: string | number;
            data: Partial<UserCreate>;
        }) => {
            // Updated to match PUT {{ADMIN}}/users/update/{id}
            return api.patch(`/v1/${tag}/update/${payload.id}`, payload.data);
        },
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: ["user-list"] });
            notifications.show({
                title: "Success",
                message: res.data?.message || "User updated successfully",
                color: "green",
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const msg = error?.response?.data?.errors 
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error?.response?.data?.message || "Update failed";
            notifications.show({ color: "red", title: "Error", message: msg });
        },
    });
};

//Update user PATCH {{ADMIN}}/users/update/{id}
export const useSingleUserUpdateMutation = () => {
    return useMutation({
        mutationKey: ["user-update"],
        mutationFn: (payload: {
            id: string | number;
            data: Partial<UserCreate>;
        }) => {
            // Updated to match PATCH {{ADMIN}}/users/update/{id}
            return api.patch(`/v1/${tag}/update/${payload.id}`, payload.data);
        },
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: ["user-list"] });
            notifications.show({
                title: "Success",
                message: res.data?.message || "User updated successfully",
                color: "green",
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const msg = error?.response?.data?.errors 
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error?.response?.data?.message || "Update failed";
            notifications.show({ color: "red", title: "Error", message: msg });
        },
    });
};

export const useUserCreateMutation = () => {
    return useMutation({
        mutationKey: ["user-create"],
        mutationFn: (payload: UserCreate) => {
            // Updated to match POST {{ADMIN}}/users/store
            return api.post(`/v1/${tag}/store`, payload);
        },
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: ["user-list"] });
            notifications.show({
                title: "Success",
                message: res.data?.message || "User created successfully",
                color: "green",
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const msg = error?.response?.data?.errors 
                ? Object.values(error.response.data.errors).flat().join(", ")
                : error?.response?.data?.message || "Creation failed";
            notifications.show({ color: "red", title: "Error", message: msg });
        },
    });
};

export const useUserDeleteMutation = () => {
    return useMutation({
        mutationKey: ["user-delete"],
        mutationFn: (id: string | number) => {
            // Updated to match DELETE {{ADMIN}}/users/destroy/{id}
            return api.delete(`/v1/${tag}/destroy/${id}`);
        },
        onSuccess: (res) => {
            qc.invalidateQueries({ queryKey: ["user-list"] });
            notifications.show({
                title: "Deleted",
                message: res.data?.message || "User removed successfully",
                color: "green",
            });
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (error: any) => {
            const msg = error?.response?.data?.message || "Delete failed";
            notifications.show({ color: "red", title: "Error", message: msg });
        },
    });
};