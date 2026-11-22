/**
 * Contact form: validation + email delivery (used by the Vercel function in /api/contact.ts).
 * The destination address lives only in the server environment (CONTACT_TO_EMAIL), never in the page.
 */

export const TOPICS = ["question", "suggestion", "problem", "other"] as const;
export type Topic = (typeof TOPICS)[number];

export interface ContactInput {
  name: string;
  email: string;
  church?: string;
  topic: Topic;
  message: string;
  /** Honeypot: real people leave it empty. */
  website?: string;
  /** ms since the form was shown (bots submit instantly). */
  elapsedMs?: number;
}

export type ContactError = "invalid_name" | "invalid_email" | "invalid_message" | "invalid_topic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContact(raw: unknown): { ok: true; value: ContactInput; spam: boolean } | { ok: false; error: ContactError } {
  const r = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const name = str(r.name, 80);
  const email = str(r.email, 120);
  const church = str(r.church, 100);
  const message = str(r.message, 4000);
  const topic = (TOPICS as readonly string[]).includes(String(r.topic)) ? (r.topic as Topic) : null;
  if (name.length < 2) return { ok: false, error: "invalid_name" };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "invalid_email" };
  if (!topic) return { ok: false, error: "invalid_topic" };
  if (message.length < 10) return { ok: false, error: "invalid_message" };
  const spam = str(r.website, 200) !== "" || (typeof r.elapsedMs === "number" && r.elapsedMs < 2500);
  return { ok: true, value: { name, email, church: church || undefined, topic, message }, spam };
}

const TOPIC_LABEL: Record<Topic, string> = {
  question: "سؤال",
  suggestion: "اقتراح",
  problem: "مشكلة",
  other: "حاجة تانية",
};

export interface MailConfig {
  apiKey?: string;
  to?: string;
  from?: string;
}

/** Sends the message through Resend (https://resend.com). Returns false if not configured or the send failed. */
export async function sendContactEmail(
  input: ContactInput,
  cfg: MailConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<"sent" | "not_configured" | "failed"> {
  if (!cfg.apiKey || !cfg.to) return "not_configured";
  const text = [
    `الاسم: ${input.name}`,
    `الإيميل: ${input.email}`,
    input.church ? `الكنيسة: ${input.church}` : null,
    `النوع: ${TOPIC_LABEL[input.topic]}`,
    "",
    input.message,
  ]
    .filter((l) => l !== null)
    .join("\n");
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${cfg.apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: cfg.from || "Church Quiz <onboarding@resend.dev>",
        to: [cfg.to],
        reply_to: input.email,
        subject: `[مسابقات الكنيسة] ${TOPIC_LABEL[input.topic]} من ${input.name}`,
        text,
      }),
    });
    return res.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}

/** Request handler shared by the Vercel function (and tests). */
export async function handleContact(request: Request, cfg: MailConfig, fetchImpl: typeof fetch = fetch): Promise<Response> {
  const json = (status: number, body: object) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json(400, { ok: false, error: "bad_request" });
  }
  const v = validateContact(body);
  if (!v.ok) return json(400, { ok: false, error: v.error });
  if (v.spam) return json(200, { ok: true }); // pretend success, drop silently
  const result = await sendContactEmail(v.value, cfg, fetchImpl);
  if (result === "sent") return json(200, { ok: true });
  return json(result === "not_configured" ? 503 : 502, { ok: false, error: result });
}
