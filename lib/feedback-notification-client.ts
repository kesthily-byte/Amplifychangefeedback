import type { FeedbackNotificationData } from "@/lib/feedback-notification-data";

export function notifyFeedbackByEmail(data: FeedbackNotificationData) {
  void fetch("/api/feedback-notification", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Feedback notification request failed (${response.status})`);
      }
    })
    .catch((error: unknown) => {
      console.error("Feedback email notification request failed", error);
    });
}
