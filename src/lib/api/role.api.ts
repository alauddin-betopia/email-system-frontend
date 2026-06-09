import { qc } from "@/components/providers/query-provider";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from ".";

export type TRole = {
    id: number;
    name: string;
    guard_name: string;
    created_at: string;
    updated_at: string;
};

type RoleListResponse = {
    data: {
        current_page: number;
        data: TRole[];
        next_page_url: string | null;
        total: number;
    };
};

/* ===================== GET ROLES ===================== */
export const useGetRoleList = (params: {
    page: number;
    per_page: number;
    search?: string;
}) =>
    useQuery({
        // Include search and page in the queryKey so TanStack Query 
        // refetches automatically when they change
        queryKey: ["role-list", params], 
        queryFn: async () => {
            const res = await api.get<RoleListResponse>(
                `/v1/roles/get`,
                { params }
            );
            return res.data.data;
        },
    });

/* ===================== CREATE ROLE ===================== */
export const useRoleCreateMutation = () =>
    useMutation({
        mutationKey: ["role-create"],
        mutationFn: (payload: { name: string }) =>
            api.post(`/v1/roles/store`, payload),

        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["role-list"] });
            notifications.show({
                color: "green",
                title: "Success",
                message: "Role created successfully",
            });
        },

        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Create failed",
                    message:
                        error?.response?.data?.errors
                            ? Object.values(error.response.data.errors)
                                  .flat()
                                  .join(", ")
                            : error.message,
                });
            }
        },
    });

/* ===================== UPDATE ROLE ===================== */
export const useRoleUpdateMutation = () =>
    useMutation({
        mutationKey: ["role-update"],
        mutationFn: (payload: {
            id: number;
            data: { name: string };
        }) =>
            api.put(`/v1/roles/update/${payload.id}`, payload.data),

        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["role-list"] });
            notifications.show({
                color: "green",
                title: "Success",
                message: "Role updated successfully",
            });
        },

        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Update failed",
                    message:
                        error?.response?.data?.errors
                            ? Object.values(error.response.data.errors)
                                  .flat()
                                  .join(", ")
                            : error.message,
                });
            }
        },
    });

/* ===================== DELETE ROLE ===================== */
export const useRoleDeleteMutation = () =>
    useMutation({
        mutationKey: ["role-delete"],
        mutationFn: (id: number) =>
            api.delete(`/v1/roles/destroy/${id}`),

        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["role-list"] });
            notifications.show({
                color: "green",
                title: "Deleted",
                message: "Role deleted successfully",
            });
        },

        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Delete failed",
                    message:
                        error?.response?.data?.errors
                            ? Object.values(error.response.data.errors)
                                  .flat()
                                  .join(", ")
                            : error.message,
                });
            }
        },
    });

/* ======================================================
   PERMISSIONS TYPES
====================================================== */
export type TPermission = {
    id: number;
    name: string;
    moduleName: string;
    permission_status?: boolean; // Matches "permission_status": false in your image
};

/* ======================================================
   GET ALL PERMISSIONS
====================================================== */
export const useGetPermissions = () =>
    useQuery({
        queryKey: ["all-permissions"],
        queryFn: async () => {
            const res = await api.get<{ data: TPermission[] }>(
                `/v1/permissions/get`
            );
            return res.data.data;
        },
    });

/* ======================================================
   ✅ GET ROLE PERMISSIONS (NEW — REQUIRED FIX)
   This is the SOURCE OF TRUTH for RolePermissionManager
====================================================== */
export const useGetRolePermissions = (roleId: number) =>
    useQuery({
        queryKey: ["role-permissions", roleId],
        queryFn: async () => {
            const res = await api.get<{ data: TPermission[] }>(
                `/v1/roleHasPermissions/get-by-role-id/${roleId}`
            );
            return res.data;
        },
        enabled: !!roleId,
        // Ensure the data is always fresh when modal opens
        staleTime: 0, 
    });

/* ======================================================
   SYNC ROLE PERMISSIONS
====================================================== */
export const useSyncRolePermissions = () =>
    useMutation({
        mutationKey: ["sync-role-permissions"],
        mutationFn: (payload: {
            roleId: number;
            permissions: string[];
        }) =>
            api.put(
                `/v1/roleHasPermissions/syncRolePermissions/${payload.roleId}`,
                { permissions: payload.permissions }
            ),

        onSuccess: (_, variables) => {
            qc.invalidateQueries({
                queryKey: ["role-permissions", variables.roleId],
            });

            notifications.show({
                color: "green",
                title: "Updated",
                message: "Role permissions updated successfully",
            });
        },

        onError: (error: { response?: { data?: { message?: string } } }) => {
            notifications.show({
                color: "red",
                title: "Update failed",
                message:
                    error.response?.data?.message ||
                    "Something went wrong",
            });
        },
    });



// in @/lib/api/role.api.ts

export const useGetRoleListUpdate = () =>
    useQuery({
        queryKey: ["all-roles"],
        queryFn: async () => {
            const res = await api.get<{ data: { data: { id: number; name: string }[] } }>(
                `/v1/roles/get`
            );
            return res.data.data.data; 
        },
    });