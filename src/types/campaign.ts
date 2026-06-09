
export type TRecipient = {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
  status: "Sent" | "Failed" | "Pending";
};


 export interface CampaignRecipientResponse {
    id: number;
    contact?: {
      name: string;
      email: string;
      phone_number: string;
      created_at?: string;
    };
    status: string;
  }
