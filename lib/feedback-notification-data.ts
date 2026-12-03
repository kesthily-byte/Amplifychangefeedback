export interface FeedbackNotificationData {
  project_slug: string | null;
  category: string;
  involves: "staff_or_other" | "executive_director" | null;
  project_title?: string | null;
  assistance?: string | null;
  feedback: string | null;
  dzongkhag: string | null;
  age?: string | null;
  gender?: string | null;
  disability?: string | null;
  community?: string | null;
  contact: string | null;
  safe_instructions?: string | null;
  voice_note_url: string | null;
}
