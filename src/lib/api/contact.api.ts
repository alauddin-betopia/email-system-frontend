import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "."; // Assuming this is your axios instance

export interface Contact {
  id: number;
  uuid: string;
  code: string;
  name: string;
  photo: string;
  phone_number: string;
  email: string;
  address: string;
  date_of_birth: string;
  date_of_joining: string;
  employee_code: string;
  department_id: number;
  designation_id: number;
  company_id: number;
  branch_id: number;
  status: number | string;
  created_at: string;
  company?: { company_name: string }; // Optional for display purposes
  branch?: { name: string };   // Optional for display purposes
  department?: { name: string }; // Optional for display purposes
  designation?: { name: string }; // Optional for display purposes
}

export interface ContactFilters {
  page?: number;
  per_page?: number;
  search?: string;
  company_id?: string | null;
  branch_id?: string | null;
  department_id?: string | null;
  designation_id?: string | null;
  dob_from?: string;
  dob_to?: string;
}

// Fetch Contacts with Filters
export const useGetContacts = (filters: ContactFilters) => {
  return useQuery({
    queryKey: ["contacts", filters],
    queryFn: async () => {
      const { data } = await api.get("/v1/contacts/get", { params: filters });
      return data;
    },
  });
};

// Fetch Contacts with Filters - For contact group management (returns only id and name)
export const useGetContactsList = (filters: ContactFilters) => {
  return useQuery({
    queryKey: ["contacts", filters],
    queryFn: async () => {
      const { data } = await api.get("/v1/contacts/get", { params: filters });
      return data?.data || [];
    },
  });
};

// Fetch Single Contact
export const useGetContactById = (id: string | null) => {
  return useQuery({
    queryKey: ["contact", id],
    queryFn: async () => {
      if (!id) return null;
      const { data } = await api.get(`/v1/contacts/get/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
};

// Create Contact
export const useCreateContactMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: async (payload: any) => {
      const { data } = await api.post("/v1/contacts/store", payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts"] }),
  });
};

// Update Contact
export const useUpdateContactMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: async ({ id, payload }: { id: number; payload: any }) => {
      const { data } = await api.put(`/v1/contacts/update/${id}`, payload);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts"] }),
  });
};

// Delete Contact
export const useDeleteContactMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/v1/contacts/destroy/${id}`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["contacts"] }),
  });
};