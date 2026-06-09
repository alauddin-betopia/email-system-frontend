import api from ".";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { CampaignRecipientResponse, TRecipient } from "@/types/campaign";

/* ===================== TYPES ===================== */
export interface TCampaign {
  id: number;
  name: string;
  code: string | number;
  subject: string;
  email_template_id: number;
  status: string;
  company_id: number | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  attachments?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recipients?: any[];
  email_stats: {
    Send: number;
    Delivery: number;
    Open: number;
  };
  schedule?: {
    schedule_type: string;
    scheduled_at: string;
    timezone: string;
    published: boolean;
  };
  template?: {
    body: string;
    name: string;
  };
}

/* ===================== HOOKS ===================== */

// Fetch Campaigns
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useGetCampaigns = (params: any) => {
  return useQuery({
    queryKey: ["campaigns", params],
    queryFn: async () => {
      const { data } = await api.get("/v1/campaign/get", { params });
      return data.data;
    },
  });
};

// Fetch Campaigns
export const useGetCampaignById = (id: number | string | null) => {
  return useQuery({
    // Using a specific key for single campaigns to avoid cache collisions with the list
    queryKey: ["campaign", id], 
    queryFn: async () => {
      // Use a template literal to inject the ID into the URL path
      const { data } = await api.get(`/v1/campaign/get/${id}`);
      return data.data;
    },
    // Only run the query if we actually have an ID
    enabled: !!id,
  });
};

// Fetch Recipients for a Campaign
export const useGetCampaignRecipients = ({ id, page, search }: { id: string | string[]; page: number; search: string }) => {
  return useQuery({
    queryKey: ["campaign-recipients", id, page, search],
    queryFn: async () => {
      const { data } = await api.get(`/v1/campaign/show-campaign-recipients/${id}`, {
        params: { page, search },
      });
      return data.data;
    },
    enabled: !!id,
  });
};

// Step 1: Create/Update Campaign
export const useCampaignStoreMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, payload }: { id?: number; payload: FormData }) => {
      if (id) return api.post(`/v1/campaign/update/${id}`, payload);
      return api.post("/v1/campaign/store", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      notifications.show({ title: "Success", message: "Campaign details saved", color: "green" });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      notifications.show({ 
        title: "Error", 
        message: err?.response?.data?.message || "Failed to save details", 
        color: "red" 
      });
    }
  });
};

// Step 2: Save Recipients
export const useSaveRecipientsMutation = (campaignId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (contactIds: number[]) => {
      const { data } = await api.post(`/v1/campaign-recipients-store/${campaignId}`, {
        contact_ids: contactIds,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      notifications.show({ title: "Success", message: "Recipients updated", color: "green" });
    },
  });
};

// Step 3: Save Schedule
export const useSaveScheduleMutation = (campaignId: number, isUpdate = false) => {
  const queryClient = useQueryClient();
  return useMutation({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    mutationFn: async (payload: any) => {
      const url = isUpdate 
        ? `/v1/campaign-schedule-update/${campaignId}` 
        : `/v1/campaign-schedule-store/${campaignId}`;
      const { data } = await api.post(url, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      notifications.show({ title: "Finalized", message: "Campaign scheduled successfully", color: "teal" });
    }
  });
};

// New: Delete Campaign
export const useDeleteCampaignMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.delete(`/v1/campaign/destroy/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["campaigns"] });
      notifications.show({ title: "Deleted", message: "Campaign removed successfully", color: "blue" });
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onError: (err: any) => {
      notifications.show({ 
        title: "Delete Failed", 
        message: err?.response?.data?.message || "Only draft campaigns can be deleted.", 
        color: "red" 
      });
    }
  });
};


// recipients by campaign id


export const fetchCampaignRecipients = async (
  campaignId: string
): Promise<TRecipient[]> => {
  const response = await api.get(`/v1/campaign/get/${campaignId}`);

  const recipients = response.data?.data?.recipients || [];


return recipients.map((item: CampaignRecipientResponse) => {
  const formatDateTime = (dateString?: string | null) => {
  if (!dateString) return "-";

  return dateString.slice(0, 19).replace("T", " ");
};

  return {
    id: item.id,
    name: item.contact?.name ?? "-",
    email: item.contact?.email ?? "-",
    phone: item.contact?.phone_number ?? "-",
    created_at: formatDateTime(item.contact?.created_at),
    status:
      item.status === "sent"
        ? "Sent"
        : item.status === "pending"
        ? "Pending"
        : "Failed",
  };
});
};

export const useCampaignRecipients = (campaignId: string) => {
  return useQuery({
    queryKey: ["campaign-recipients", campaignId],
    queryFn: () => fetchCampaignRecipients(campaignId),
    enabled: !!campaignId,
  });
};

