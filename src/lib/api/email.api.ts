
import { EmailRecipientApi, StoreEmailPayload } from "@/types/email";
import api from ".";
import { useMutation, useQuery } from "@tanstack/react-query";

export interface TRecipient {
  id: number;
  email: string;
  status: string;
  sent_at: string | null;
  queued_at: string;
  name?: string; 
  phone?: string;
}

// export const fetchContacts = async (search?: string) => {
//   const response = await api.get("/v1/contacts/get", {
//     params: { search },
//   });

  
//   const contacts = response.data?.data?.data || [];


//   if (!Array.isArray(contacts)) return [];

//   return contacts.map((contact: { email: string }) => ({
//     value: contact.email,
//     label: contact.email,
//   }));
// };

export const fetchContacts = async (search?: string) => {
  const response = await api.get("/v1/contacts/get", {
    params: { search },
  });
  return response.data?.data?.data || [];
};


// export const useContactOptions = (search: string) => {
//   return useQuery({
//     queryKey: ["contact-options", search],
//     queryFn: () => fetchContacts(search),
//     staleTime: 1000 * 60 * 5,
//   });
// };

// Update your hook to accept a 'type'
export const useContactOptions = (search: string, type: string) => {
  return useQuery({
    // Adding the 'type' (to/cc/bcc) ensures the cache doesn't mix "To" results with "Cc" results
    queryKey: ["contact-options", type, search], 
    queryFn: () => fetchContacts(search),
    staleTime: 0,
    gcTime: 1000 * 60 * 5, 
    enabled: true,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    select: (contacts: any[]) => {
      const unique = Array.from(new Map(contacts.map(item => [item.email, item])).values());
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return unique.map((contact: any) => ({
        value: contact.email,
        label: `${contact.name} ${contact.email}`,
        raw: contact 
      }));
    },
  });
};


export const useEmailTemplates = (search: string) => {
  return useQuery({
    queryKey: ["email-templates", search],
    queryFn: async () => {
      const { data } = await api.get(
        `/v1/email-template/get`,
        {
          params: { search }, 
        }
      );
      return data?.data?.data || [];
    },
  });
};

export const fetchEmails = async (page: number, search?: string) => {
  const response = await api.get("/v1/email/get", {
    params: {
      page,
      search,
    },
  });
  const emailData = response.data?.data;
  return {
    emails: emailData?.data || [],
    total: emailData?.total || 0,
    currentPage: emailData?.current_page || 1,
    perPage: emailData?.per_page || 10,
  };
};

export const useEmails = (page: number, search: string) => {
  return useQuery({
    queryKey: ["emails", page, search],
    queryFn: () => fetchEmails(page, search),
  });
};

export const fetchEmailRecipients = async (emailId: string) => {
  const response = await api.get(
    `/v1/email/get-recipients/${emailId}`
  );
  const recipients = response.data?.data || [];
  return recipients.map((item: EmailRecipientApi) => ({
    id: item.id,
    name: item.contact?.name || "-",
    email: item.email,
    phone: item.contact?.phone_number || "-",
    sent_at: item.sent_at || "-",
    status: item.status === "sent" ? "Sent" : "Failed",
  }));
};

export const useEmailRecipients = (emailId: string) => {
  return useQuery({
    queryKey: ["email-recipients", emailId],
    queryFn: () => fetchEmailRecipients(emailId),
    enabled: !!emailId,
  });
};

//Show email recipients count in email list
export const useShowEmailRecipients = (id: string, page: number = 1) => {
  return useQuery({
    queryKey: ["email-recipients", id, page],
    queryFn: async () => {
      const response = await api.get(`/v1/email/show-recipients/${id}?page=${page}`);
      return response.data.data;
    },
    enabled: !!id,
  });
};

// export const storeEmail = async (payload: StoreEmailPayload) => {
//   const { data } = await api.post("/v1/email/store", payload);
//   return data;
// };

// export const useStoreEmail = () => {
//   return useMutation({
//     mutationFn: storeEmail,
//   });
// };

export const storeEmail = async (payload: StoreEmailPayload | FormData) => {
  const { data } = await api.post("/v1/email/store", payload, {
    headers: payload instanceof FormData 
      ? { "Content-Type": "multipart/form-data" } 
      : {},
  });
  return data;
};

export const useStoreEmail = () => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return useMutation<any, any, StoreEmailPayload | FormData>({
    mutationFn: (variables) => storeEmail(variables),
  });
};

// ------------------------- Preview / Spam / Test-send APIs -------------------------
export const previewEmail = async (payload: { template_id?: number; email_id?: number; vars?: any }) => {
  const { data } = await api.post('/v1/email/preview', payload);
  return data;
};

export const usePreviewEmail = () => {
  return useMutation({
    mutationFn: (payload: { template_id?: number; email_id?: number; vars?: any }) => previewEmail(payload),
  });
};

export const spamCheck = async (payload: { html?: string; template_id?: number; email_id?: number; vars?: any }) => {
  const { data } = await api.post('/v1/email/spam-check', payload);
  return data;
};

export const useSpamCheck = () => {
  return useMutation({
    mutationFn: (payload: { html?: string; template_id?: number; email_id?: number; vars?: any }) => spamCheck(payload),
  });
};

export const testSend = async (payload: { recipient: string; template_id?: number; email_id?: number; vars?: any; confirm: boolean; subject?: string }) => {
  const { data } = await api.post('/v1/email/test-send', payload);
  return data;
};

export const useTestSend = () => {
  return useMutation({
    mutationFn: (payload: { recipient: string; template_id?: number; email_id?: number; vars?: any; confirm: boolean; subject?: string }) => testSend(payload),
  });
};