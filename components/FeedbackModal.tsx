"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  Mic,
  Send,
  ShieldAlert,
  Square,
  Trash2,
  X,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { notifyFeedbackByEmail } from "@/lib/feedback-notification-client";
import {
  SafeguardingContacts,
  SafeguardingProcedures,
} from "@/components/SafeguardingInformation";

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  projectTitle: string;
  projectSlug: string;
  recipientEmail?: string;
}

interface FeedbackModalProviderProps {
  children: ReactNode;
  projectTitle: string;
  projectSlug: string;
  recipientEmail?: string;
}

interface FeedbackContextValue {
  openModal: () => void;
}

type Category =
  | "compliment"
  | "suggestion"
  | "issue"
  | "question"
  | "safeguarding";
type Involves = "staff_or_other" | "executive_director";
type Assistance = "yes" | "no" | "unsure";
type SubmissionError = "validation" | "submit";

interface FormValues {
  category: Category | "";
  involves: Involves | "";
  assistance: Assistance | "";
  feedback: string;
  location: string;
  age: string;
  gender: string;
  disability: string;
  community: string;
  contact: string;
  safeInstructions: string;
}

interface Option {
  value: string;
  label: string;
}

const CATEGORIES: Option[] = [
  { value: "compliment", label: "Compliment / What went well" },
  { value: "suggestion", label: "Suggestion / Idea for improvement" },
  { value: "issue", label: "Service or Program Issue" },
  { value: "question", label: "Question / Information Request" },
  {
    value: "safeguarding",
    label: "Safeguarding Concern / Misconduct / Abuse",
  },
];

const ASSISTANCE_OPTIONS: Option[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "unsure", label: "Unsure" },
];

const LOCATIONS: Option[] = [
  { value: "Thimphu", label: "Thimphu" },
  { value: "Paro", label: "Paro" },
  { value: "Punakha", label: "Punakha" },
  { value: "Chukha", label: "Chukha" },
  { value: "Wangdue Phodrang", label: "Wangdue Phodrang" },
  { value: "Trongsa", label: "Trongsa" },
  { value: "Bumthang", label: "Bumthang" },
  { value: "Mongar", label: "Mongar" },
  { value: "Trashigang", label: "Trashigang" },
  { value: "Trashiyangtse", label: "Trashiyangtse" },
  { value: "Lhuentse", label: "Lhuentse" },
  { value: "Pemagatshel", label: "Pemagatshel" },
  { value: "Samdrup Jongkhar", label: "Samdrup Jongkhar" },
  { value: "Sarpang", label: "Sarpang" },
  { value: "Tsirang", label: "Tsirang" },
  { value: "Dagana", label: "Dagana" },
  { value: "Samtse", label: "Samtse" },
  { value: "Haa", label: "Haa" },
  { value: "Gasa", label: "Gasa" },
  { value: "Zhemgang", label: "Zhemgang" },
  { value: "online", label: "Online / Helpline Service" },
  { value: "general", label: "General / Other Activity" },
  { value: "prefer_not", label: "Prefer not to say" },
];

const AGE_OPTIONS: Option[] = [
  { value: "under_18", label: "Under 18" },
  { value: "18_24", label: "18–24" },
  { value: "25_34", label: "25–34" },
  { value: "35_49", label: "35–49" },
  { value: "50_plus", label: "50+" },
  { value: "prefer_not", label: "Prefer not to say" },
];

const GENDER_OPTIONS: Option[] = [
  { value: "woman_girl", label: "Woman / Girl" },
  { value: "man_boy", label: "Man / Boy" },
  { value: "gender_diverse", label: "Non-binary / Gender diverse" },
  { value: "prefer_not", label: "Prefer not to say" },
];

const DISABILITY_OPTIONS: Option[] = [
  { value: "yes", label: "Yes" },
  { value: "no", label: "No" },
  { value: "prefer_not", label: "Prefer not to say" },
];

const COMMUNITY_OPTIONS: Option[] = [
  { value: "urban", label: "Urban / Town" },
  { value: "rural", label: "Rural / Village" },
  { value: "remote", label: "Remote / Hard-to-reach area" },
  { value: "prefer_not", label: "Prefer not to say" },
];

const INITIAL_VALUES: FormValues = {
  category: "",
  involves: "",
  assistance: "",
  feedback: "",
  location: "",
  age: "",
  gender: "",
  disability: "",
  community: "",
  contact: "",
  safeInstructions: "",
};

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackModalProvider({
  children,
  projectTitle,
  projectSlug,
  recipientEmail,
}: FeedbackModalProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <FeedbackContext.Provider value={{ openModal: () => setIsOpen(true) }}>
      {children}
      <FeedbackModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        projectTitle={projectTitle}
        projectSlug={projectSlug}
        recipientEmail={recipientEmail}
      />
    </FeedbackContext.Provider>
  );
}

export function FeedbackModalTrigger({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  const context = useContext(FeedbackContext);
  if (!context) {
    throw new Error(
      "FeedbackModalTrigger must be rendered inside FeedbackModalProvider.",
    );
  }

  return (
    <button className={className} onClick={context.openModal} type="button">
      {children}
    </button>
  );
}

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

export default function FeedbackModal({
  isOpen,
  onClose,
  projectTitle,
  projectSlug,
  recipientEmail,
}: FeedbackModalProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [microphoneError, setMicrophoneError] = useState(false);
  const [submissionError, setSubmissionError] =
    useState<SubmissionError | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionNotice, setSubmissionNotice] = useState("");

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const submissionControllerRef = useRef<AbortController | null>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  const updateValue = useCallback(
    <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
      setValues((current) => ({ ...current, [key]: value }));
      setSubmissionError(null);
    },
    [],
  );

  const revokeAudioUrl = useCallback(() => {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioUrl(null);
    setAudioBlob(null);
  }, []);

  const stopTracks = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }, []);

  const clearRecordingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearFormState = useCallback(() => {
    clearRecordingTimer();
    submissionControllerRef.current?.abort();
    submissionControllerRef.current = null;
    const recorder = recorderRef.current;
    if (recorder) {
      recorder.ondataavailable = null;
      recorder.onstop = null;
      recorder.onerror = null;
      if (recorder.state !== "inactive") recorder.stop();
    }
    recorderRef.current = null;
    stopTracks();
    chunksRef.current = [];
    startedAtRef.current = null;
    revokeAudioUrl();
    setValues(INITIAL_VALUES);
    setIsRecording(false);
    setRecordingSeconds(0);
    setMicrophoneError(false);
    setSubmissionError(null);
    setSubmissionNotice("");
    setIsSubmitting(false);
  }, [clearRecordingTimer, revokeAudioUrl, stopTracks]);

  const closeModal = useCallback(() => {
    if (isSubmitting) return;
    clearFormState();
    setSubmitted(false);
    onClose();
  }, [clearFormState, isSubmitting, onClose]);

  const quickExit = useCallback(() => {
    clearFormState();
    window.location.replace("https://google.com");
  }, [clearFormState]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) closeModal();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [closeModal, isOpen, isSubmitting]);

  useEffect(() => {
    if (submitted) confirmationRef.current?.focus();
  }, [submitted]);

  useEffect(
    () => () => {
      clearRecordingTimer();
      submissionControllerRef.current?.abort();
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== "inactive") recorder.stop();
      }
      recorderRef.current = null;
      stopTracks();
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    },
    [clearRecordingTimer, stopTracks],
  );

  const startRecording = async () => {
    setMicrophoneError(false);
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicrophoneError(true);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      const mimeType = ["audio/webm;codecs=opus", "audio/webm"].find((type) =>
        MediaRecorder.isTypeSupported(type),
      );
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      startedAtRef.current = Date.now();
      setRecordingSeconds(0);
      setIsRecording(true);
      recorder.ondataavailable = (event: BlobEvent) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 0) {
          if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
          const nextUrl = URL.createObjectURL(blob);
          audioUrlRef.current = nextUrl;
          setAudioBlob(blob);
          setAudioUrl(nextUrl);
        }
        chunksRef.current = [];
        recorderRef.current = null;
        startedAtRef.current = null;
        clearRecordingTimer();
        stopTracks();
        setIsRecording(false);
      };
      recorder.onerror = () => {
        clearRecordingTimer();
        stopTracks();
        setIsRecording(false);
        setMicrophoneError(true);
      };
      recorder.start(1000);
      timerRef.current = setInterval(() => {
        const startedAt = startedAtRef.current;
        if (startedAt === null) return;
        const elapsed = Math.floor((Date.now() - startedAt) / 1000);
        setRecordingSeconds(Math.min(elapsed, 120));
        if (elapsed >= 120) {
          clearRecordingTimer();
          if (recorder.state !== "inactive") recorder.stop();
        }
      }, 250);
    } catch {
      stopTracks();
      setIsRecording(false);
      setMicrophoneError(true);
    }
  };

  const stopRecording = () => {
    clearRecordingTimer();
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  };

  const deleteRecording = () => {
    revokeAudioUrl();
    setRecordingSeconds(0);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmissionError(null);
    if (
      !values.category ||
      (values.category === "safeguarding" && !values.involves) ||
      (!values.feedback.trim() && !audioBlob) ||
      isRecording
    ) {
      setSubmissionError("validation");
      return;
    }

    setIsSubmitting(true);
    const controller = new AbortController();
    submissionControllerRef.current = controller;
    let voiceNoteUrl: string | null = null;

    try {
      if (audioBlob) {
        const extension =
          audioBlob.type.includes("mpeg") || audioBlob.type.includes("mp3")
            ? "mp3"
            : "webm";
        const filePath = `${projectSlug || "general"}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage
          .from("feedback-audio")
          .upload(filePath, audioBlob, {
            contentType: audioBlob.type || `audio/${extension}`,
            upsert: false,
          });
        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("feedback-audio")
          .getPublicUrl(filePath);
        voiceNoteUrl = publicUrlData.publicUrl;
      }

      if (values.category === "safeguarding") {
        await notifyFeedbackByEmail(
          {
            project_slug: projectSlug || null,
            category: values.category,
            involves: values.involves || null,
            project_title: projectTitle,
            assistance: values.assistance || null,
            feedback: values.feedback.trim() || null,
            dzongkhag: values.location || null,
            age: values.age || null,
            gender: values.gender || null,
            disability: values.disability || null,
            community: values.community || null,
            contact: values.contact.trim() || null,
            safe_instructions: values.safeInstructions.trim() || null,
            voice_note_url: voiceNoteUrl,
          },
          controller.signal,
        );
      } else {
        const endpoint =
          process.env.NEXT_PUBLIC_FORM_ENDPOINT ||
          "https://api.web3forms.com/submit";
        const response = await fetch(endpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_key: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "",
            subject: `[Lhak-Sam | AmplifyChange Feedback] ${projectTitle}`,
            ...(recipientEmail ? { to: recipientEmail } : {}),
            project: projectTitle,
            project_slug: projectSlug,
            category: values.category,
            feedback: values.feedback.trim(),
            location: values.location,
            age: values.age,
            gender: values.gender,
            disability: values.disability,
            community: values.community,
            contact: values.contact.trim(),
            safe_instructions: values.safeInstructions.trim(),
            voice_note_url: voiceNoteUrl,
          }),
          signal: controller.signal,
        });
        const result = (await response.json()) as {
          success?: boolean;
          message?: string;
        };
        if (!response.ok || result.success === false) {
          throw new Error(
            result.message || "Feedback endpoint rejected submission.",
          );
        }
      }
    } catch (deliveryError) {
      if (!controller.signal.aborted) {
        console.error(
          audioBlob && !voiceNoteUrl
            ? "Feedback audio upload failed."
            : "Feedback email delivery failed.",
          deliveryError,
        );
        setSubmissionError("submit");
        submissionControllerRef.current = null;
        setIsSubmitting(false);
      }
      return;
    }

    const boardEscalation =
      values.category === "safeguarding" &&
      values.involves === "executive_director";
    const backupSubmission = boardEscalation
      ? null
      : supabase.from("feedback").insert({
          project_slug: projectSlug || null,
          category: values.category,
          feedback: values.feedback.trim() || null,
          dzongkhag: values.location || null,
          contact: values.contact.trim() || null,
          voice_note_url: voiceNoteUrl,
        });

    let backupFailed = false;
    try {
      if (backupSubmission) {
        const { error: insertError } = await backupSubmission.abortSignal(
          controller.signal,
        );
        if (insertError) throw insertError;
        if (!boardEscalation) {
          void notifyFeedbackByEmail({
            project_slug: projectSlug || null,
            category: values.category,
            involves: null,
            project_title: projectTitle,
            feedback: values.feedback.trim() || null,
            dzongkhag: values.location || null,
            age: values.age || null,
            gender: values.gender || null,
            disability: values.disability || null,
            community: values.community || null,
            contact: values.contact.trim() || null,
            safe_instructions: values.safeInstructions.trim() || null,
            voice_note_url: voiceNoteUrl,
          }).catch((notificationError: unknown) => {
            console.error(
              "Feedback email notification request failed",
              notificationError,
            );
          });
        }
      }
    } catch (backupError) {
      if (!controller.signal.aborted) {
        console.error(
          "Feedback email sent, but Supabase backup failed.",
          backupError,
        );
        backupFailed = true;
      }
    } finally {
      if (submissionControllerRef.current === controller) {
        submissionControllerRef.current = null;
      }
      setIsSubmitting(false);
    }

    clearFormState();
    setSubmitted(true);
    if (backupFailed) {
      setSubmissionNotice(
        "Your feedback was sent by email, but the database backup could not be saved. Please contact the website administrator if this is important.",
      );
    }
  };

  const errorMessage =
    submissionError === "validation"
      ? "Choose a feedback category and add written feedback or a voice note before submitting."
      : submissionError === "submit"
        ? "Your feedback could not be sent. Please check your connection and try again."
        : null;

  const renderRadioOptions = (
    name: string,
    options: Option[],
    value: string,
    onChange: (value: string) => void,
  ) => (
    <div className="mt-3 flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option.value}
          className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-700 transition hover:border-teal-400 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-teal-600"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={(event) => onChange(event.target.value)}
            className="size-4 shrink-0 accent-teal-700"
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );

  const sectionClass =
    "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";
  const labelClass = "block text-sm font-semibold leading-relaxed text-slate-800";
  const hintClass = "mt-1 text-sm leading-relaxed text-slate-600";
  const textInputClass =
    "mt-2 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-4 focus:ring-teal-600/15";

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 leading-relaxed text-slate-900 backdrop-blur-xs"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeModal();
      }}
    >
      <section
        aria-labelledby="feedback-modal-title"
        aria-modal="true"
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
        lang="en"
        role="dialog"
      >
        <div className="sticky -top-6 z-20 -mx-6 -mt-6 mb-5 flex items-start justify-between gap-4 border-b border-slate-200 bg-white/95 px-6 pb-4 pt-6 backdrop-blur-md">
          <div className="pr-10">
            {!submitted ? (
              <>
                <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
                  <ShieldAlert aria-hidden="true" className="size-4" />
                  AmplifyChange
                </p>
                <h2
                  className="text-2xl font-bold tracking-tight text-slate-950"
                  id="feedback-modal-title"
                >
                  Your Voice &amp; Safety Matter
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Share feedback, ask a question, or report a safeguarding
                  concern safely. Every question is optional unless marked
                  required.
                </p>
                {projectSlug && (
                  <p className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-teal-800">
                    <ArrowLeft aria-hidden="true" className="size-4" />
                    Project: {projectTitle}
                  </p>
                )}
              </>
            ) : (
              <h2 className="text-xl font-bold text-slate-950" id="feedback-modal-title">
                Thank you for sharing your feedback
              </h2>
            )}
          </div>
          <button
            aria-label="Close feedback form"
            className="sticky top-0 -mr-2 -mt-2 shrink-0 rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-teal-700"
            disabled={isSubmitting}
            onClick={closeModal}
            type="button"
          >
            <X aria-hidden="true" className="size-5" />
          </button>
        </div>

        {!submitted ? (
          <>
            <SafeguardingContacts />
            <button
              className="my-5 inline-flex min-h-10 items-center justify-center rounded-xl bg-red-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              onClick={quickExit}
              type="button"
            >
              Clear &amp; Exit
            </button>

            <aside
              aria-labelledby="privacy-title"
              className="mb-5 rounded-2xl border border-[#2874B2] bg-[#F0F7FC] p-5 text-slate-950 shadow-sm sm:p-6"
            >
              <h3
                className="flex items-start gap-2 text-base font-bold leading-relaxed"
                id="privacy-title"
              >
                <ShieldAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                Your privacy and safety come first
              </h3>
              <p className="mt-2 text-sm leading-relaxed">
                This form does not ask for your name. The optional location
                question may identify a small community, and you may leave it
                blank. You may also leave contact details blank; if you choose
                to share them, they will be included in your message and can
                identify you. Written feedback is stored in Lhak-Sam&apos;s
                project feedback database, except reports involving the
                Executive Director, which are sent directly to the Board
                Chairperson and not saved to that general database. If you
                record a voice note, it is stored in Lhak-Sam&apos;s feedback
                audio storage. A public listening link is sent to the assigned
                recipient by email; anyone with that link may be able to access
                the recording.
                Please avoid names and identifying details unless you want Lhak-Sam&apos;s
                safeguarding team to investigate a specific incident. If
                someone walks up behind you, use Quick Exit at the top of the
                screen.
              </p>
            </aside>

            <form
              aria-busy={isSubmitting}
              className="space-y-5"
              noValidate
              onSubmit={handleSubmit}
            >
              <input name="project_slug" type="hidden" value={projectSlug} />
              <input name="project" type="hidden" value={projectTitle} />
              <section className={sectionClass}>
                <fieldset
                  aria-invalid={
                    submissionError === "validation" && !values.category
                  }
                  aria-required="true"
                  aria-describedby={
                    submissionError === "validation" && !values.category
                      ? "form-error"
                      : undefined
                  }
                >
                  <legend className={labelClass}>
                    <span className="mr-2 text-teal-700">02</span>
                    What type of feedback or report would you like to share today?
                    <span className="ml-2 text-xs font-medium uppercase tracking-wide text-[#1F5C8E]">
                      Required
                    </span>
                  </legend>
                  <div className="mt-4 grid gap-3">
                    {CATEGORIES.map((category, index) => {
                      const urgent = category.value === "safeguarding";
                      const selected = values.category === category.value;
                      return (
                        <label
                          className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed transition focus-within:ring-4 ${
                            urgent
                              ? selected
                                ? "border-red-600 bg-red-50 text-red-950 ring-red-600/15"
                                : "border-red-300 bg-red-50 text-slate-800 hover:border-red-500 focus-within:ring-red-600/15"
                              : selected
                                ? "border-teal-600 bg-teal-50 text-teal-950 ring-teal-600/15"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 focus-within:ring-teal-600/15"
                          }`}
                          key={category.value}
                        >
                          <input
                            aria-label={category.label}
                            checked={selected}
                            className="mt-1 size-4 shrink-0 accent-teal-700"
                            name="category"
                            onChange={() => {
                              updateValue("category", category.value as Category);
                              if (!urgent) {
                                updateValue("assistance", "");
                                updateValue("involves", "");
                              } else {
                                updateValue("involves", "");
                              }
                            }}
                            type="radio"
                            value={category.value}
                          />
                          {urgent && (
                            <CircleAlert
                              aria-hidden="true"
                              className={`mt-0.5 size-5 shrink-0 ${selected ? "text-red-700" : "text-[#2874B2]"}`}
                            />
                          )}
                          <span className="font-medium">{category.label}</span>
                          {index === 4 && (
                            <span className="sr-only">Urgent category</span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                {values.category === "safeguarding" && (
                  <div className="mt-5 space-y-4 rounded-xl border border-red-200 bg-red-50 p-4 sm:p-5">
                    <fieldset
                      aria-required="true"
                      aria-invalid={
                        submissionError === "validation" && !values.involves
                      }
                      aria-describedby={
                        submissionError === "validation" && !values.involves
                          ? "form-error"
                          : undefined
                      }
                    >
                      <legend className={labelClass}>
                        02B Who does this safeguarding concern involve?
                        <span className="ml-2 text-xs font-medium uppercase tracking-wide text-[#1F5C8E]">
                          Required
                        </span>
                      </legend>
                      <div className="mt-3 space-y-3">
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 has-[:checked]:border-teal-600 has-[:checked]:bg-teal-50">
                          <input
                            type="radio"
                            name="involves"
                            value="staff_or_other"
                            required
                            checked={values.involves === "staff_or_other"}
                            onChange={() =>
                              updateValue("involves", "staff_or_other")
                            }
                            className="mt-1 size-4 shrink-0 accent-teal-700"
                          />
                          <span>
                            <span className="block font-medium">
                              Staff member, volunteer, partner, or community member
                            </span>
                            <span className="mt-1 block text-slate-600">
                              Routes confidentially to Lhak-Sam&apos;s Safety
                              Officer (Dha Raj Rai).
                            </span>
                          </span>
                        </label>
                        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800 has-[:checked]:border-red-600 has-[:checked]:bg-red-50">
                          <input
                            type="radio"
                            name="involves"
                            value="executive_director"
                            required
                            checked={values.involves === "executive_director"}
                            onChange={() =>
                              updateValue("involves", "executive_director")
                            }
                            className="mt-1 size-4 shrink-0 accent-red-700"
                          />
                          <span>
                            <span className="block font-medium">
                              The Head of the Organization (Executive Director)
                            </span>
                            <span className="mt-1 block text-slate-600">
                              Routes strictly to the Chairperson of the Board
                              (Rinchen Lethro). The Executive Director has zero
                              access to this report.
                            </span>
                          </span>
                        </label>
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend className={labelClass}>
                        Does someone need immediate medical or safety assistance?
                      </legend>
                      {renderRadioOptions(
                        "assistance",
                        ASSISTANCE_OPTIONS,
                        values.assistance,
                        (value) => updateValue("assistance", value as Assistance),
                      )}
                    </fieldset>
                    <div className="rounded-lg border border-red-200 bg-white p-4 text-sm leading-relaxed text-red-950">
                      <p className="font-bold">Immediate danger?</p>
                      <p className="mt-1">
                        If you or someone else is in immediate danger, call
                        Bhutan emergency services right away: 113 (Police), 112
                        (Ambulance), or 1010 (RENEW / Women &amp; Children
                        Helpline).
                      </p>
                    </div>
                  </div>
                )}
              </section>

              <section className={sectionClass}>
                <label className={labelClass} htmlFor="feedback-message">
                  <span className="mr-2 text-teal-700">03</span>
                  Please share your feedback, question, or concern below.
                </label>
                <p className={hintClass} id="feedback-hint">
                  Take your time and share your feedback in the language that
                  feels most comfortable to you.
                </p>
                <textarea
                  aria-describedby="feedback-hint"
                  className={textInputClass}
                  id="feedback-message"
                  name="feedback"
                  onChange={(event) => updateValue("feedback", event.target.value)}
                  rows={5}
                  value={values.feedback}
                />
              </section>

              <section className={sectionClass}>
                <h3 className={labelClass}>
                  <span className="mr-2 text-teal-700">04</span>
                  Prefer to speak instead of typing? Record a short voice
                  message here (Optional).
                </h3>
                <p className={hintClass}>
                  Tap the microphone icon to record. Please avoid saying your
                  name. Recording stops automatically after 2 minutes.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">
                  {isRecording ? (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
                        <span
                          aria-hidden="true"
                          className="size-2.5 animate-pulse rounded-full bg-teal-700 motion-reduce:animate-none"
                        />
                        Recording
                      </span>
                      <span
                        aria-label={`Recording: ${formatTime(recordingSeconds)}`}
                        className="min-w-14 font-mono text-sm tabular-nums text-slate-700"
                        role="timer"
                      >
                        {formatTime(recordingSeconds)}
                      </span>
                      <button
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                        onClick={stopRecording}
                        type="button"
                      >
                        <Square
                          aria-hidden="true"
                          className="size-4 fill-current"
                        />
                        Stop recording
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                        onClick={startRecording}
                        type="button"
                      >
                        <Mic aria-hidden="true" className="size-4" />
                        {audioBlob ? "Record again" : "Record voice note"}
                      </button>
                      {audioUrl && (
                        <>
                          <audio
                            aria-label="Play recording"
                            className="h-11 max-w-full"
                            controls
                            src={audioUrl}
                          />
                          <button
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                            onClick={deleteRecording}
                            type="button"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                            Delete recording
                          </button>
                        </>
                      )}
                      {audioBlob && !audioUrl && (
                        <span className="text-sm text-slate-600">
                          Play recording
                        </span>
                      )}
                    </>
                  )}
                  {microphoneError && (
                    <p
                      className="w-full text-sm leading-relaxed text-[#1F5C8E]"
                      role="alert"
                    >
                      We couldn&apos;t access your microphone. Check your
                      browser permissions and allow microphone access for this
                      site, then try again.
                    </p>
                  )}
                </div>
              </section>

              <section className={sectionClass}>
                <h3 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">05</span>
                  Service, activity and outreach
                </h3>
                <div className="mt-5">
                  <label className={labelClass} htmlFor="location">
                    Which activity, clinic, or Dzongkhag does your feedback
                    relate to? (Optional)
                  </label>
                  <div className="relative">
                    <select
                      className={`${textInputClass} appearance-none pr-10`}
                      id="location"
                      name="location"
                      onChange={(event) =>
                        updateValue("location", event.target.value)
                      }
                      value={values.location}
                    >
                      <option value="">Choose an option</option>
                      {LOCATIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-4 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                    />
                  </div>
                </div>
              </section>

              <section className={sectionClass}>
                <h3 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">06</span>
                  Optional demographic information
                </h3>
                <p className={hintClass}>
                  The next 4 questions are completely optional. They help us
                  ensure our services reach everyone fairly.
                </p>
                <fieldset className="mt-5">
                  <legend className={labelClass}>Age group (Optional)</legend>
                  {renderRadioOptions("age", AGE_OPTIONS, values.age, (value) =>
                    updateValue("age", value),
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>
                    Gender identity (Optional)
                  </legend>
                  {renderRadioOptions(
                    "gender",
                    GENDER_OPTIONS,
                    values.gender,
                    (value) => updateValue("gender", value),
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>
                    Do you identify as a person with a disability or have
                    difficulty seeing, hearing, walking, or communicating?
                    (Optional)
                  </legend>
                  {renderRadioOptions(
                    "disability",
                    DISABILITY_OPTIONS,
                    values.disability,
                    (value) => updateValue("disability", value),
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>
                    Which best describes where you live? (Optional)
                  </legend>
                  {renderRadioOptions(
                    "community",
                    COMMUNITY_OPTIONS,
                    values.community,
                    (value) => updateValue("community", value),
                  )}
                </fieldset>
              </section>

              <section className={sectionClass}>
                <h3 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">07</span>
                  Optional follow-up
                </h3>
                <label
                  className={`${labelClass} mt-4`}
                  htmlFor="contact"
                >
                  Would you like a reply from our team? (Optional)
                </label>
                <p className={hintClass} id="contact-hint">
                  Leave this blank to avoid sharing contact details. If you
                  want a response, share a safe phone number, WhatsApp, or
                  email address. Contact details can identify you. If you
                  report a safeguarding concern and leave contact details, only
                  the assigned investigator (Safety Officer Dha Raj Rai or
                  Board Chairperson Rinchen Lethro) will contact you.
                </p>
                <input
                  aria-describedby="contact-hint"
                  autoComplete="off"
                  className={textInputClass}
                  id="contact"
                  name="contact"
                  onChange={(event) => {
                    updateValue("contact", event.target.value);
                    if (!event.target.value) {
                      setValues((current) => ({
                        ...current,
                        safeInstructions: "",
                      }));
                    }
                  }}
                  type="text"
                  value={values.contact}
                />
                {values.contact.trim().length > 0 && (
                  <div className="mt-5">
                    <label
                      className={labelClass}
                      htmlFor="safe-instructions"
                    >
                      Best time or safe way to reach you (Optional)
                    </label>
                    <p className={hintClass} id="safe-instructions-hint">
                      For example, “WhatsApp message only after 5 PM” or “Do
                      not leave a voicemail”.
                    </p>
                    <input
                      aria-describedby="safe-instructions-hint"
                      autoComplete="off"
                      className={textInputClass}
                      id="safe-instructions"
                      name="safe_instructions"
                      onChange={(event) =>
                        updateValue("safeInstructions", event.target.value)
                      }
                      type="text"
                      value={values.safeInstructions}
                    />
                  </div>
                )}
              </section>

              <SafeguardingProcedures />

              {errorMessage && (
                <div
                  aria-live="assertive"
                  className="rounded-xl border border-[#2874B2] bg-[#F0F7FC] p-4 text-sm font-medium leading-relaxed text-[#1F5C8E]"
                  id="form-error"
                  role="alert"
                >
                  <span className="flex items-start gap-2">
                    <CircleAlert
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0"
                    />
                    {errorMessage}
                  </span>
                </div>
              )}

              <button
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#136B36] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#0E5229] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E5229] disabled:cursor-not-allowed disabled:opacity-60"
                disabled={isSubmitting || isRecording}
                type="submit"
              >
                <Send aria-hidden="true" className="size-4" />
                {isSubmitting ? "Sending…" : "Send feedback"}
              </button>
            </form>
          </>
        ) : (
          <section className="my-8 rounded-2xl border border-teal-200 bg-white p-7 text-center shadow-sm sm:p-10">
            <CheckCircle2
              aria-hidden="true"
              className="mx-auto size-14 text-teal-700"
            />
            <h2
              className="mt-5 text-2xl font-bold text-slate-950 focus:outline-none sm:text-3xl"
              ref={confirmationRef}
              tabIndex={-1}
            >
              Thank you for sharing your feedback
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-slate-600">
              Your message has been sent. We appreciate you taking the time to
              help us improve.
            </p>
            {submissionNotice && (
              <p
                className="mx-auto mt-4 max-w-lg rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-sm text-amber-950"
                role="status"
              >
                {submissionNotice}
              </p>
            )}
            <button
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              onClick={quickExit}
              type="button"
            >
              Clear &amp; Exit
            </button>
            <button
              className="mt-4 block w-full text-center text-sm font-semibold text-teal-800 underline decoration-teal-300 underline-offset-4 hover:text-teal-950"
              onClick={closeModal}
              type="button"
            >
              Return to Main Website
            </button>
          </section>
        )}
      </section>
    </div>
  );
}
