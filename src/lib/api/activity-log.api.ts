import api from ".";
import { useQuery } from "@tanstack/react-query";

export interface TActivityLog {
  id: number;
  log_name: string;
  event: string;
  description: string;
  subject_type: string;
  properties: string;
  created_at: string;
  user: string | null;
}

export interface ActivityLogFilters {
  page?: number;
  perPage?: number;
  search?: string;
  actionValue?: string;
  user?: string;
  log_name?: string;
  subject_type?: string;
  date_from?: string;
  date_to?: string;
}

export const useGetActivityLogs = (filters: ActivityLogFilters) => {
  return useQuery({
    queryKey: ["activity-logs", filters],
    queryFn: async () => {
      const { data } = await api.get("/v1/activity-logs/get", { params: filters });
      return data as {
        data: TActivityLog[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
      };
    },
  });
};
