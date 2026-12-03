import type { FeedbackNotificationData } from "@/lib/feedback-notification-data";

export async function notifyFeedbackByEmail(
  data: FeedbackNotificationData,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch("/api/feedback-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal,
  });
  if (!response.ok) {
    throw new Error(`Feedback notification request failed (${response.status})`);
  }
}
