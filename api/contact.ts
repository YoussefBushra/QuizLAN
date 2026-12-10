/**
 * Vercel serverless function: POST /api/contact
 * Configure in Vercel → Project → Settings → Environment Variables:
 *   RESEND_API_KEY      API key from https://resend.com (free tier is enough)
 *   CONTACT_TO_EMAIL    where messages are delivered (your inbox)
 *   CONTACT_FROM_EMAIL  optional sender, e.g. "Church Quiz <hello@your-domain.com>"
 */
import { handleContact } from "../src/lib/contact.js";

export async function POST(request: Request): Promise<Response> {
  return handleContact(request, {
    apiKey: process.env.RESEND_API_KEY,
    to: process.env.CONTACT_TO_EMAIL,
    from: process.env.CONTACT_FROM_EMAIL,
  });
}
