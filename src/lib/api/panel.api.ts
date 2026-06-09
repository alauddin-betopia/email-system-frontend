import { qc } from "@/components/providers/query-provider";
import { ListResponse } from "@/types";
import { PanelCreate, TPanel } from "@/types/panel";
import { notifications } from "@mantine/notifications";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import api from ".";

const tag = `panels`;

export const useGetPanelList = (
    params: {
        page: number;
        per_page: number;
        search?: string;
    } & Partial<Record<keyof TPanel, string>>
) =>
    useQuery({
        queryKey: ["panel-list", params],
        queryFn: async () => {
            const data = await api.get<ListResponse<TPanel>>(
                `/v1/${tag}/get`,
                params
                    ? {
                          params,
                      }
                    : undefined
            );

            return data.data.data;
        },
    });

export const useGetPanel = (id: string | number) =>
    useQuery({
        queryKey: ["panel", id],
        queryFn: async () => {
            const data = await api.get<{ data: TPanel }>(
                `/v1/${tag}/get/${id}`
            );
            return data.data.data;
        },
        enabled: !!id,
    });

export const usePanelCreateMutation = () => {
    return useMutation({
        mutationKey: ["panel-create"],
        mutationFn: (payload: PanelCreate) => {
            return api.post(`/v1/${tag}/store`, payload);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["panel-list"] });
        },
        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Create failed",
                    message:
                        "Failed due to " + error?.response?.data?.errors
                            ? Object.values(error?.response?.data?.errors)
                                  .flat(1)
                                  .join(", ")
                            : error?.message,
                });
            }
        },
    });
};

export const usePanelUpdateMutation = () => {
    return useMutation({
        mutationKey: ["panel-update"],
        mutationFn: (payload: {
            id: string | number;
            data: Partial<PanelCreate>;
        }) => {
            return api.put(`/v1/${tag}/update/${payload.id}`, payload.data);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["panel-list"] });
        },
        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Update failed",
                    message:
                        "Failed due to " + error?.response?.data?.errors
                            ? Object.values(error?.response?.data?.errors)
                                  .flat(1)
                                  .join(", ")
                            : error?.message,
                });
            }
        },
    });
};

export const usePanelDeleteMutation = () => {
    return useMutation({
        mutationKey: ["panel-delete"],
        mutationFn: (id: string | number) => {
            return api.delete(`/v1/${tag}/destroy/${id}`);
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["panel-list"] });
            notifications.show({
                color: "green",
                title: "Success",
                message: "Panel deleted successfully",
            });
        },
        onError: (error) => {
            if (error instanceof AxiosError) {
                notifications.show({
                    color: "red",
                    title: "Delete failed",
                    message:
                        "Failed due to " + error?.response?.data?.errors
                            ? Object.values(error?.response?.data?.errors)
                                  .flat(1)
                                  .join(", ")
                            : error?.message,
                });
            }
        },
    });
};
