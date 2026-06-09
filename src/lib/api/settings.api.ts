import api from ".";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export interface TSetting {
  id: number;
  scope: "global" | "tenant";
  scope_id: number | null;
  key: string;
  description: string;
  value: {
    selected: string | string[];
    description: string;
    option: Array<{
      key: string;
      name: string;
      is_editable: boolean;
      // Replace [key: string]: any with unknown or a specific union
      [key: string]: string | number | boolean | null | undefined | unknown; 
    }>;
    active_status: boolean;
  };
}

export const useGetSettings = () => {
  return useQuery<TSetting[]>({
    queryKey: ["settings"],
    queryFn: async () => {
      const { data } = await api.get("/v1/settings/get");
      return data;
    },
  });
};

export const useUpdateSetting = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ key, selected }: { key: string; selected: string | string[] }) => {
      const { data } = await api.put(`/v1/settings/update/${key}`, { selected });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
    },
  });
};