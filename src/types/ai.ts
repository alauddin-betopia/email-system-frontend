export interface AISummaryResponse {
  summary: string;
  email_id?: number | null;
}

export interface AIReplyResponse {
  suggested_reply: string;
  follow_up_suggestions: string[];
}

export interface AIRewriteResponse {
  rewritten_text: string;
}

export interface AIComposeResponse {
  subject: string;
  body: string;
}

export interface AIGenerateSubjectResponse {
  subject: string;
}

export interface AIUsageLog {
  id: number;
  user_id: number | null;
  company_id: number | null;
  feature_type: "summarize" | "reply" | "rewrite" | "compose" | "generate_subject";
  prompt_preview: string | null;
  duration_ms: number | null;
  success: boolean;
  error_message: string | null;
  model: string | null;
  created_at: string;
}

export type ToneOption = "professional" | "friendly" | "concise" | "formal";
export type RewriteAction = "rewrite" | "improve_grammar" | "change_tone";
