import { useQuery } from "@tanstack/react-query";
import api from ".";

export interface TVisitor {
  id: number;
  code: string;
  uuid: string;
  name: string;
  email: string;
  phone: string | null;
  timezone: string;
  created_at: string;
  updated_at: string;
}

export interface TVisitorResponse {
  data: {
    current_page: number;
    data: TVisitor[];
    last_page: number;
    per_page: number;
    total: number;
  };
  message: string;
  status: string;
  code: number;
}

export interface TVisitorParams {
  page?: number;
  per_page?: number;
  search?: string;
  from_date?: string;
  to_date?: string;
}

export const useGetVisitors = (params: TVisitorParams) => {
  return useQuery<TVisitorResponse>({
    queryKey: ["visitors", params],
    queryFn: async () => {
      const { data } = await api.get("/v1/visitor/get", { params });
      return data;
    },
  });
};