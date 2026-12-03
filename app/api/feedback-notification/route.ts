import { sendFeedbackNotification } from "@/lib/send-feedback-email";
import type { FeedbackNotificationData } from "@/lib/feedback-notification-data";

function isFeedbackNotificationData(
  value: unknown,
): value is FeedbackNotificationData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (
    (data.project_slug === null || typeof data.project_slug === "string") &&
    typeof data.category === "string" &&
    (data.involves === null ||
      data.involves === "staff_or_other" ||
      data.involves === "executive_director") &&
    (data.category !== "safeguarding" ||
      data.involves === "staff_or_other" ||
      data.involves === "executive_director") &&
    isOptionalString(data.project_title) &&
    isOptionalString(data.assistance) &&
    (data.feedback === null || typeof data.feedback === "string") &&
    (data.dzongkhag === null || typeof data.dzongkhag === "string") &&
    isOptionalString(data.age) &&
    isOptionalString(data.gender) &&
    isOptionalString(data.disability) &&
    isOptionalString(data.community) &&
    (data.contact === null || typeof data.contact === "string") &&
    isOptionalString(data.safe_instructions) &&
    (data.voice_note_url === null || typeof data.voice_note_url === "string")
  );
}

function isOptionalString(value: unknown): boolean {
  return value === undefined || value === null || typeof value === "string";
}

export async function POST(request: Request) {
  let data: unknown;
  try {
    data = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON request body" }, { status: 400 });
  }

  if (!isFeedbackNotificationData(data)) {
    return Response.json({ error: "Invalid feedback notification data" }, { status: 400 });
  }

  try {
    await sendFeedbackNotification(data);
  } catch (error) {
    console.error("Feedback notification email could not be sent", error);
    return Response.json(
      { error: "Feedback notification email could not be sent" },
      { status: 502 },
    );
  }

  return Response.json({ accepted: true });
}
