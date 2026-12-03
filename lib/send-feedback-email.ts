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
  const isSafeguarding = data.category === "safeguarding";
  if (
    isSafeguarding &&
    data.involves !== "staff_or_other" &&
    data.involves !== "executive_director"
  ) {
    throw new Error("Safeguarding feedback must specify who the concern involves");
  }

  const isBoardEscalation =
    isSafeguarding && data.involves === "executive_director";
  const recipientEnvironmentVariable = isBoardEscalation
    ? "CHAIRPERSON_EMAIL"
    : isSafeguarding
      ? "SAFEGUARDING_EMAILS"
      : "STANDARD_FEEDBACK_EMAILS";
  const recipientFallback = isBoardEscalation
    ? "rlethro@gmail.com"
    : isSafeguarding
      ? "raipramod70@yahoo.com"
      : "";
  const recipientSetting =
    process.env[recipientEnvironmentVariable]?.trim() || recipientFallback;
  const recipients = isBoardEscalation
    ? [recipientSetting]
    : recipientSetting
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
  const subject = isBoardEscalation
    ? "[URGENT SAFEGUARDING - BOARD ESCALATION]"
    : isSafeguarding
      ? "[URGENT SAFEGUARDING - Lhak-Sam]"
      : `[Lhak-Sam Feedback] ${projectSlug}`;
  const fields = [
    ["Project", projectSlug],
    ...(data.project_title ? [["Project title", data.project_title]] : []),
    ["Category", data.category],
    ...(isSafeguarding
      ? [
          [
            "Concern involves",
            data.involves === "executive_director"
              ? "The Head of the Organization (Executive Director)"
              : "Staff member, volunteer, partner, or community member",
          ],
        ]
      : []),
    ...(data.assistance ? [["Immediate assistance", data.assistance]] : []),
    ["Activity, clinic, or Dzongkhag", data.dzongkhag || "Not specified"],
    ["Written message", data.feedback || "None provided"],
    ...(data.age ? [["Age group", data.age]] : []),
    ...(data.gender ? [["Gender identity", data.gender]] : []),
    ...(data.disability ? [["Disability", data.disability]] : []),
    ...(data.community ? [["Community type", data.community]] : []),
    ["Voice note", getVoiceNoteHtml(data.voice_note_url)],
    ["Optional follow-up contact", data.contact || "Anonymous"],
    ...(data.safe_instructions
      ? [["Safe contact instructions", data.safe_instructions]]
      : []),
  ] as const;
  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:10px;border:1px solid #e5e7eb;background:#f9fafb">${escapeHtml(label)}</th><td style="padding:10px;border:1px solid #e5e7eb;white-space:pre-wrap">${label === "Voice note" ? value : escapeHtml(value)}</td></tr>`,
    )
    .join("");
  const urgentBanner = isSafeguarding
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
