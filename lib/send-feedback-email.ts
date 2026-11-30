import "server-only";
import { Resend } from "resend";
import type { FeedbackNotificationData } from "@/lib/feedback-notification-data";

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function getVoiceNoteHtml(url: string | null) {
  if (!url) return "None recorded";

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      return escapeHtml(url);
    }

    return `<a href="${escapeHtml(parsedUrl.toString())}">Listen to voice note</a>`;
  } catch {
    return escapeHtml(url);
  }
}

export async function sendFeedbackNotification(data: FeedbackNotificationData) {
  const isUrgent = /safeguarding|urgent/i.test(data.category);
  const recipientEnvironmentVariable = isUrgent
    ? "SAFEGUARDING_EMAILS"
    : "STANDARD_FEEDBACK_EMAILS";
  const recipients = (process.env[recipientEnvironmentVariable] ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  if (!process.env.RESEND_API_KEY) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  if (recipients.length === 0) {
    throw new Error(`${recipientEnvironmentVariable} has no configured recipients`);
  }

  const projectSlug = data.project_slug || "Not specified";
  const subjectPrefix = isUrgent
    ? "[URGENT SAFEGUARDING]"
    : "[Lhak-Sam Feedback]";
  const subject = `${subjectPrefix} ${projectSlug}`;
  const fields = [
    ["Project", projectSlug],
    ["Category", data.category],
    ["Activity, clinic, or Dzongkhag", data.dzongkhag || "Not specified"],
    ["Written message", data.feedback || "None provided"],
    ["Voice note", getVoiceNoteHtml(data.voice_note_url)],
    ["Optional follow-up contact", data.contact || "Anonymous"],
  ] as const;
  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:10px;border:1px solid #e5e7eb;background:#f9fafb">${escapeHtml(label)}</th><td style="padding:10px;border:1px solid #e5e7eb;white-space:pre-wrap">${label === "Voice note" ? value : escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const urgentBanner = isUrgent
    ? '<div style="padding:14px 18px;background:#b91c1c;color:#fff;font-weight:700">URGENT SAFEGUARDING CONCERN</div>'
    : "";
  const html = `<div style="font-family:Arial,sans-serif;color:#111827;max-width:720px;margin:0 auto">${urgentBanner}<h1 style="font-size:20px">New feedback submission</h1><table style="width:100%;border-collapse:collapse"><tbody>${rows}</tbody></table></div>`;

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from:
      process.env.RESEND_FROM_EMAIL ||
      "Lhak-Sam Feedback <onboarding@resend.dev>",
    to: recipients,
    subject,
    html,
  });
  if (error) throw new Error(`Resend failed: ${error.message}`);
}
