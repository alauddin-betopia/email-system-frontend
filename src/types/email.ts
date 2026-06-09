export interface StoreEmailPayload {
  subject: string;
  body: string;
  body_type: string;
  contacts: string[];
  cc_emails: string[];
  bcc_emails: string[];
  company_id: number;
}
export interface EmailRecipientApi {
  id: number;
  email: string;
  sent_at: string | null;
  status: string;
  contact?: {
    name?: string;
    phone_number?: string;
  };
}
