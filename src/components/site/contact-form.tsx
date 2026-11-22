"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TOPICS, type Topic } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const TEXT = {
  ar: {
    name: "اسمك",
    email: "إيميلك",
    emailHint: "علشان نقدر نرد عليك",
    church: "الكنيسة (اختياري)",
    topic: "الموضوع",
    topics: { question: "سؤال", suggestion: "اقتراح", problem: "مشكلة", other: "حاجة تانية" } as Record<Topic, string>,
    message: "رسالتك",
    messagePh: "اكتب لنا اللي في بالك… سؤال، اقتراح، أو مشكلة قابلتك",
    send: "ابعت الرسالة",
    sending: "بنبعت…",
    sentTitle: "وصلتنا رسالتك، شكرًا!",
    sentBody: "هنرد عليك على الإيميل في أقرب وقت.",
    another: "ابعت رسالة تانية",
    errors: {
      invalid_name: "اكتب اسمك من فضلك.",
      invalid_email: "الإيميل مش مكتوب صح.",
      invalid_message: "الرسالة قصيرة شوية، وضّح أكتر من فضلك.",
      invalid_topic: "اختار موضوع الرسالة.",
      generic: "حصلت مشكلة ومقدرناش نبعت الرسالة. جرّب تاني بعد شوية.",
    } as Record<string, string>,
  },
  en: {
    name: "Your name",
    email: "Your email",
    emailHint: "So we can reply to you",
    church: "Church (optional)",
    topic: "Topic",
    topics: { question: "Question", suggestion: "Suggestion", problem: "Problem", other: "Something else" } as Record<Topic, string>,
    message: "Your message",
    messagePh: "Tell us what's on your mind… a question, an idea, or a problem you ran into",
    send: "Send message",
    sending: "Sending…",
    sentTitle: "Message received — thank you!",
    sentBody: "We'll reply by email as soon as we can.",
    another: "Send another message",
    errors: {
      invalid_name: "Please enter your name.",
      invalid_email: "That email address doesn't look right.",
      invalid_message: "Your message is a bit short — please add more detail.",
      invalid_topic: "Please choose a topic.",
      generic: "Something went wrong and the message wasn't sent. Please try again later.",
    } as Record<string, string>,
  },
};

const empty = { name: "", email: "", church: "", topic: "question" as Topic, message: "", website: "" };

export function ContactForm({ className }: { className?: string }) {
  const { lang } = useI18n();
  const tx = TEXT[lang];
  const [form, setForm] = useState(empty);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, elapsedMs: Date.now() - shownAt.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (res.ok && data.ok) {
        setState("sent");
        setForm(empty);
        return;
      }
      setError(tx.errors[data.error ?? ""] ?? tx.errors.generic);
    } catch {
      setError(tx.errors.generic);
    }
    setState("idle");
  };

  if (state === "sent") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className={cn("flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center text-foreground shadow-xl", className)}
      >
        <CheckCircle2 className="size-14 text-emerald-500" />
        <h3 className="text-2xl font-black">{tx.sentTitle}</h3>
        <p className="text-muted-foreground">{tx.sentBody}</p>
        <Button
          variant="outline"
          onClick={() => {
            shownAt.current = Date.now();
            setState("idle");
          }}
        >
          {tx.another}
        </Button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={submit} className={cn("grid gap-4 rounded-3xl bg-white p-6 text-foreground shadow-xl sm:p-8", className)} noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="c-name">{tx.name}</Label>
          <Input id="c-name" autoComplete="name" required maxLength={80} value={form.name} onChange={set("name")} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="c-email">{tx.email}</Label>
          <Input
            id="c-email"
            type="email"
            dir="ltr"
            autoComplete="email"
            required
            maxLength={120}
            placeholder={tx.emailHint}
            value={form.email}
            onChange={set("email")}
            className="text-start"
          />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="c-church">{tx.church}</Label>
          <Input id="c-church" maxLength={100} value={form.church} onChange={set("church")} />
        </div>
        <div className="grid gap-2">
          <Label>{tx.topic}</Label>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={tx.topic}>
            {TOPICS.map((tp) => (
              <button
                key={tp}
                type="button"
                role="radio"
                aria-checked={form.topic === tp}
                onClick={() => setForm((f) => ({ ...f, topic: tp }))}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-bold transition",
                  form.topic === tp ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/70",
                )}
              >
                {tx.topics[tp]}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="c-message">{tx.message}</Label>
        <Textarea
          id="c-message"
          required
          maxLength={4000}
          rows={5}
          placeholder={tx.messagePh}
          value={form.message}
          onChange={set("message")}
          className="min-h-32"
        />
      </div>
      {/* Honeypot: hidden from people, bots fill it in */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set("website")} />
        </label>
      </div>
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
      <Button type="submit" size="lg" disabled={state === "sending"} className="justify-self-start">
        {state === "sending" ? <Loader2 className="animate-spin" /> : <Send className="rtl:-scale-x-100" />}
        {state === "sending" ? tx.sending : tx.send}
      </Button>
    </form>
  );
}
