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
    (data.feedback === null || typeof data.feedback === "string") &&
    (data.dzongkhag === null || typeof data.dzongkhag === "string") &&
    (data.contact === null || typeof data.contact === "string") &&
    (data.voice_note_url === null || typeof data.voice_note_url === "string")
  );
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
  }

  return Response.json({ accepted: true });
}
