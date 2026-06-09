import { useQuery } from "@tanstack/react-query";
import api from ".";

// Branch API
export const useGetBranches = (params: { company_id?: string | null; search?: string }) => {
  return useQuery({
    queryKey: ["branches-filter", params.company_id, params.search],
    queryFn: async () => {
      const { data } = await api.get("/v1/branch/get", { params });
      return data?.data?.data || [];
    },
    enabled: !!params.company_id,
  });
};

// Department API 
export const useGetDepartments = (params: { 
  company_id?: string | null; 
  branch_id?: string | null; 
  search?: string 
}) => {
  return useQuery({
    // Important: QueryKey must include both IDs
    queryKey: ["departments-filter", params.company_id, params.branch_id, params.search],
    queryFn: async () => {
      const { data } = await api.get("/v1/department/get", { params });
      return data?.data?.data || [];
    },
    // Only fetch if BOTH company and branch are selected
    enabled: !!params.company_id && !!params.branch_id,
  });
};

// Designation API
export const useGetDesignations = (params: { 
  company_id?: string | null; 
  branch_id?: string | null; 
  department_id?: string | null;
  search?: string 
}) => {
  return useQuery({
    queryKey: ["designations-filter", params.company_id, params.branch_id, params.department_id, params.search],
    queryFn: async () => {
      const { data } = await api.get("/v1/designation/get", { params });
      return data?.data?.data || [];
    },
    enabled: !!params.company_id && !!params.branch_id && !!params.department_id,
  });
};