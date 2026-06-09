import api from ".";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";

/* ===================== TYPES ===================== */
export type TContact = {
  id: number;
  name: string;
  email: string;
  phone_number: string;
};

export type TContactGroup = {
  id: number;
  code: string;
  name: string;
  description: string;
  status: "active" | "inactive";
  company_id: number;
  contacts_count?: number;
  company?: {
    id: number;
    company_name: string;
  };
  contacts: TContact[];
};

export type TContactGroupPayload = {
  name: string;
  description: string;
  status: string;
  company_id?: number | null;
  contacts: { contact_id: number }[];
};

/* ===================== HOOKS ===================== */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useGetContactGroupList = (params: any) => {
  return useQuery({
    queryKey: ["contact-groups", params],
    queryFn: async () => {
      const res = await api.get("/v1/contact-group/get", { params });
      return res.data.data;
    },
  });
};

export const useContactGroupCreateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TContactGroupPayload) => api.post("/v1/contact-group/store", payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["contact-groups"] });
      notifications.show({
        title: "Success",
        message: res.data.message || "Group created successfully",
        color: "green",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      notifications.show({
        title: "Error",
        message: err.response?.data?.message || "Failed to create",
        color: "red",
      });
    },
  });
};

export const useContactGroupUpdateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: TContactGroupPayload }) =>
      api.put(`/v1/contact-group/update/${id}`, payload),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["contact-groups"] });
      notifications.show({
        title: "Updated",
        message: res.data.message || "Group updated successfully",
        color: "indigo",
      });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      notifications.show({
        title: "Error",
        message: err.response?.data?.message || "Update failed",
        color: "red",
      });
    },
  });
};

export const useContactGroupDeleteMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.delete(`/v1/contact-group/destroy/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["contact-groups"] });
      notifications.show({
        title: "Deleted",
        message: "Contact group has been removed",
        color: "red",
      });
    },
  });
};