import { describe, expect, it, vi } from "vitest";
import { handleContact, validateContact } from "../src/lib/contact";

const good = { name: "مينا", email: "mina@example.com", topic: "suggestion", message: "فكرة حلوة للبرنامج الجاي", elapsedMs: 9000 };
const req = (body: unknown) =>
  new Request("http://x/api/contact", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) });

describe("contact form", () => {
  it("validates input", () => {
    expect(validateContact({ ...good, email: "nope" })).toEqual({ ok: false, error: "invalid_email" });
    expect(validateContact({ ...good, message: "short" })).toEqual({ ok: false, error: "invalid_message" });
    expect(validateContact({ ...good, topic: "x" })).toEqual({ ok: false, error: "invalid_topic" });
    expect(validateContact(good)).toMatchObject({ ok: true, spam: false });
    expect(validateContact({ ...good, website: "http://spam" })).toMatchObject({ ok: true, spam: true });
    expect(validateContact({ ...good, elapsedMs: 300 })).toMatchObject({ ok: true, spam: true });
  });

  it("sends through Resend with reply-to the visitor", async () => {
    const fetchMock = vi.fn(async () => new Response("{}", { status: 200 }));
    const res = await handleContact(req(good), { apiKey: "k", to: "owner@example.com" }, fetchMock as unknown as typeof fetch);
    expect(res.status).toBe(200);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const sent = JSON.parse(String(init.body));
    expect(sent.to).toEqual(["owner@example.com"]);
    expect(sent.reply_to).toBe("mina@example.com");
    expect(sent.text).toContain("فكرة حلوة");
  });

  it("drops spam silently, rejects bad input, reports missing config", async () => {
    const fetchMock = vi.fn();
    const spam = await handleContact(req({ ...good, website: "x" }), { apiKey: "k", to: "o@e.com" }, fetchMock as unknown as typeof fetch);
    expect(spam.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect((await handleContact(req("not json"), {})).status).toBe(400);
    expect((await handleContact(req({ ...good, name: "" }), {})).status).toBe(400);
    expect((await handleContact(req(good), {})).status).toBe(503);
  });
});
