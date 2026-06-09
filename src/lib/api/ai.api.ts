import api from ".";
import { useMutation } from "@tanstack/react-query";

const AI_TIMEOUT = 120000;

const PH_REGEX = /\{\{(.+?)\}\}|\[(.+?)\]/g;

type Placeholder = { match: string; before: string; after: string };

const CTX_LEN = 40;

function findPlaceholders(original: string): Placeholder[] {
  const result: Placeholder[] = [];
  let m: RegExpExecArray | null;
  const re = new RegExp(PH_REGEX.source, 'g');
  while ((m = re.exec(original)) !== null) {
    const idx = m.index;
    const match = m[0];
    const before = original.slice(Math.max(0, idx - CTX_LEN), idx);
    const after = original.slice(idx + match.length, idx + match.length + CTX_LEN);
    result.push({ match, before, after });
  }
  return result;
}

function fixPlaceholders(response: string, placeholders: Placeholder[]): string {
  let result = response;
  for (const ph of placeholders) {
    if (result.includes(ph.match)) continue; // already correct

    // trim context to avoid whitespace mismatches
    const before = ph.before.trimEnd();
    const after = ph.after.trimStart();

    const beforeIdx = result.indexOf(before);
    const afterIdx = result.indexOf(after);

    if (beforeIdx !== -1 && afterIdx !== -1 && afterIdx > beforeIdx + before.length) {
      const start = beforeIdx + before.length;
      const end = afterIdx;
      const replacement = result.slice(start, end);
      if (replacement.trim() !== ph.match.trim()) {
        result = result.slice(0, start) + ph.match + result.slice(end);
      }
    }
  }
  return result;
}

function processResponse<T>(obj: T, fields: (keyof T)[], placeholders: Placeholder[]): T {
  const result = { ...obj };
  for (const field of fields) {
    if (typeof result[field] === 'string') {
      result[field] = fixPlaceholders(result[field] as string, placeholders) as T[keyof T];
    }
  }
  return result;
}

export const useEmailSummary = () => {
  return useMutation({
    mutationFn: async ({
      body,
      email_id,
      max_length,
    }: {
      body: string;
      email_id?: number | null;
      max_length?: number;
    }) => {
      const placeholders = findPlaceholders(body);
      const { data } = await api.post("/v1/email/summarize", {
        body,
        email_id,
        max_length,
      }, { timeout: AI_TIMEOUT });
      const result = data.data as { summary: string; email_id: number | null };
      return processResponse(result, ['summary'], placeholders);
    },
  });
};

export type ReplyTone = "professional" | "friendly" | "concise" | "formal";

export interface GenerateReplyResult {
  suggested_reply: string;
  follow_up_suggestions: string[];
}

export const useGenerateReply = () => {
  return useMutation({
    mutationFn: async ({
      conversation,
      tone,
    }: {
      conversation: string;
      tone: ReplyTone;
    }) => {
      const placeholders = findPlaceholders(conversation);
      const { data } = await api.post("/v1/email/generate-reply", {
        conversation,
        tone,
      }, { timeout: AI_TIMEOUT });
      const result = data.data as GenerateReplyResult;
      return processResponse(result, ['suggested_reply'], placeholders);
    },
  });
};

export type RewriteAction = "rewrite" | "improve_grammar" | "change_tone";

export const useRewriteText = () => {
  return useMutation({
    mutationFn: async ({
      text,
      tone,
      action,
    }: {
      text: string;
      tone: ReplyTone;
      action: RewriteAction;
    }) => {
      const placeholders = findPlaceholders(text);
      const { data } = await api.post("/v1/email/rewrite", {
        text,
        tone,
        action,
      }, { timeout: AI_TIMEOUT });
      const result = data.data as { rewritten_text: string };
      return processResponse(result, ['rewritten_text'], placeholders);
    },
  });
};

export const useGenerateSubject = () => {
  return useMutation({
    mutationFn: async ({ body }: { body: string }) => {
      const placeholders = findPlaceholders(body);
      const { data } = await api.post("/v1/email/generate-subject", {
        body,
      }, { timeout: AI_TIMEOUT });
      const result = data.data as { subject: string };
      return processResponse(result, ['subject'], placeholders);
    },
  });
};

export const useComposeEmail = () => {
  return useMutation({
    mutationFn: async ({
      prompt,
      tone,
    }: {
      prompt: string;
      tone: ReplyTone;
    }) => {
      const { data } = await api.post("/v1/email/compose", {
        prompt,
        tone,
      }, { timeout: AI_TIMEOUT });
      return data.data as { email_content: string };
    },
  });
};
