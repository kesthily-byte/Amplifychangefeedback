"use client";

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
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  Suspense,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSiteContext } from "@/components/SiteContext";
import { notifyFeedbackByEmail } from "@/lib/feedback-notification-client";
import { supabase } from "@/lib/supabase";
import RevealOnScroll from "@/components/RevealOnScroll";
import {
  SafeguardingContacts,
  SafeguardingProcedures,
} from "@/components/SafeguardingInformation";

type Category =
  | "compliment"
  | "suggestion"
  | "issue"
  | "question"
  | "safeguarding";
type Involves = "staff_or_other" | "executive_director";
type Assistance = "yes" | "no" | "unsure";
type SubmissionError = "validation" | "endpoint" | "submit";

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

interface Translation {
  pageTitle: string;
  pageSubtitle: string;
  quickExit: string;
  privacyTitle: string;
  privacyBody: string;
  categoryTitle: string;
  required: string;
  categories: Option[];
  assistanceTitle: string;
  assistanceOptions: Option[];
  emergencyTitle: string;
  emergencyBody: string;
  writtenTitle: string;
  writtenHint: string;
  voiceTitle: string;
  voiceHint: string;
  record: string;
  recordAgain: string;
  stop: string;
  play: string;
  deleteRecording: string;
  recording: string;
  micError: string;
  locationTitle: string;
  chooseLocation: string;
  locations: Option[];
  demographicsTitle: string;
  demographicsNote: string;
  ageTitle: string;
  ageOptions: Option[];
  genderTitle: string;
  genderOptions: Option[];
  disabilityTitle: string;
  disabilityOptions: Option[];
  communityTitle: string;
  communityOptions: Option[];
  contactTitle: string;
  contactHint: string;
  safeInstructionsTitle: string;
  safeInstructionsHint: string;
  validationError: string;
  endpointError?: string;
  submitError: string;
  submit: string;
  submitting: string;
  confirmationTitle: string;
  confirmationBody: string;
  clearAndExit: string;
  returnToSite: string;
}

const translations: Translation = {
    pageTitle: "Your Voice & Safety Matter",
    pageSubtitle:
      "Share feedback, ask a question, or report a safeguarding concern safely. Every question is optional unless marked required.",
    quickExit: "Quick Exit",
    privacyTitle: "Your privacy and safety come first",
    privacyBody:
      "This form does not ask for your name. The optional location question may identify a small community, and you may leave it blank. You may also leave contact details blank; if you choose to share them, they will be included in your message and can identify you. Written feedback is stored in Lhak-Sam's project feedback database, except reports involving the Executive Director, which are sent directly to the Board Chairperson and not saved to that general database. If you record a voice note, it is stored in Lhak-Sam's feedback audio storage. A public listening link is sent to the assigned recipient by email; anyone with that link may be able to access the recording. Please avoid names and identifying details unless you want Lhak-Sam's safeguarding team to investigate a specific incident. If someone walks up behind you, use Quick Exit at the top of the screen.",
    categoryTitle: "What type of feedback or report would you like to share today?",
    required: "Required",
    categories: [
      { value: "compliment", label: "Compliment / What went well" },
      { value: "suggestion", label: "Suggestion / Idea for improvement" },
      { value: "issue", label: "Service or Program Issue" },
      { value: "question", label: "Question / Information Request" },
      {
        value: "safeguarding",
        label: "Safeguarding Concern / Misconduct / Abuse",
      },
    ],
    assistanceTitle:
      "Does someone need immediate medical or safety assistance?",
    assistanceOptions: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "unsure", label: "Unsure" },
    ],
    emergencyTitle: "Immediate danger?",
    emergencyBody:
      "If you or someone else is in immediate danger, call Bhutan emergency services right away: 113 (Police), 112 (Ambulance), or 1010 (RENEW / Women & Children Helpline).",
    writtenTitle: "Please share your feedback, question, or concern below.",
    writtenHint:
      "Take your time and share your feedback in the language that feels most comfortable to you.",
    voiceTitle:
      "Prefer to speak instead of typing? Record a short voice message here (Optional).",
    voiceHint:
      "Tap the microphone icon to record. Please avoid saying your name. Recording stops automatically after 2 minutes.",
    record: "Record voice note",
    recordAgain: "Record again",
    stop: "Stop recording",
    play: "Play recording",
    deleteRecording: "Delete recording",
    recording: "Recording",
    micError:
      "We couldn't access your microphone. Check your browser permissions and allow microphone access for this site, then try again.",
    locationTitle:
      "Which activity, clinic, or Dzongkhag does your feedback relate to? (Optional)",
    chooseLocation: "Choose an option",
    locations: [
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
    ],
    demographicsTitle: "Optional demographic information",
    demographicsNote:
      "The next 4 questions are completely optional. They help us ensure our services reach everyone fairly.",
    ageTitle: "Age group (Optional)",
    ageOptions: [
      { value: "under_18", label: "Under 18" },
      { value: "18_24", label: "18–24" },
      { value: "25_34", label: "25–34" },
      { value: "35_49", label: "35–49" },
      { value: "50_plus", label: "50+" },
      { value: "prefer_not", label: "Prefer not to say" },
    ],
    genderTitle: "Gender identity (Optional)",
    genderOptions: [
      { value: "woman_girl", label: "Woman / Girl" },
      { value: "man_boy", label: "Man / Boy" },
      { value: "gender_diverse", label: "Non-binary / Gender diverse" },
      { value: "prefer_not", label: "Prefer not to say" },
    ],
    disabilityTitle:
      "Do you identify as a person with a disability or have difficulty seeing, hearing, walking, or communicating? (Optional)",
    disabilityOptions: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "prefer_not", label: "Prefer not to say" },
    ],
    communityTitle: "Which best describes where you live? (Optional)",
    communityOptions: [
      { value: "urban", label: "Urban / Town" },
      { value: "rural", label: "Rural / Village" },
      { value: "remote", label: "Remote / Hard-to-reach area" },
      { value: "prefer_not", label: "Prefer not to say" },
    ],
    contactTitle: "Would you like a reply from our team? (Optional)",
    contactHint:
      "Leave this blank to avoid sharing contact details. If you want a response, share a safe phone number, WhatsApp, or email address. Contact details can identify you. If you report a safeguarding concern and leave contact details, only the assigned investigator (Safety Officer Dha Raj Rai or Board Chairperson Rinchen Lethro) will contact you.",
    safeInstructionsTitle: "Best time or safe way to reach you (Optional)",
    safeInstructionsHint:
      "For example, “WhatsApp message only after 5 PM” or “Do not leave a voicemail”.",
    validationError:
      "Choose a feedback category, answer Question 02B for safeguarding concerns, and add written feedback or a voice note before submitting.",
    endpointError:
      "Voice-note delivery is not configured. Delete the recording and share your feedback in writing, or contact the website administrator.",
    submitError:
      "Your feedback could not be sent. Please check your connection and try again.",
    submit: "Send feedback",
    submitting: "Sending…",
    confirmationTitle: "Thank you for sharing your feedback",
    confirmationBody:
      "Your message has been sent. We appreciate you taking the time to help us improve.",
    clearAndExit: "Clear & Exit",
    returnToSite: "Return to Main Website",
};

/*
  Legacy Dzongkha translations remain below for reference while translation
  support is disabled. The feedback experience currently renders English only.
*/
const legacyDzongkhaTranslations: Translation = {
    pageTitle: "ཁྱོད་ཀྱི་བསམ་འཆར་གལ་ཅན་ཨིན།",
    pageSubtitle:
      "བདེ་འཇགས་ཐོག་ལས་བསམ་འཆར་བཤད་གནང་། དགོས་མཁོ་ཅན་ཟེར་མ་བཀོད་པའི་དྲི་བ་ཚུ་ག་ར་འདོད་མོས་ཨིན།",
    quickExit: "མགྱོགས་པར་ཕྱིར་ཐོན།",
    privacyTitle: "ཁྱོད་ཀྱི་གསང་བ་དང་བདེ་འཇགས་གལ་ཆེ།",
    privacyBody:
      "འདི་གིས་ཁྱོད་ཀྱི་མིང་མི་འདྲི། འདོད་མོས་ས་གནས་ཀྱི་དྲི་བ་འདི་གིས་སྡེ་ཚན་ཆུང་ཀུ་ཅིག་ངོ་ཤེས་བཅུག་སྲིདཔ་ལས་ སྟོངམ་བཞག་ཆོག། འབྲེལ་བའི་གནས་ཚུལ་ཡང་སྟོངམ་བཞག་ཆོག། དེ་བྱིན་པ་ཅིན་ ཁྱོད་ཀྱི་འཕྲིན་དོན་ནང་ཚུདཔ་ལས་ ཁྱོད་ངོ་ཤེས་ཚུགས། བསམ་འཆར་འདི་ང་བཅས་ཀྱི་གློག་འཕྲིན་ཞབས་ཏོག་ལུ་ཐད་ཀར་བཏངམ་ཨིནམ་ལས་ དེ་གིས་ IP ཁ་བྱང་བཟུམ་གྱི་འཕྲུལ་རིག་གནས་ཚུལ་ལེན་སྲིད། Lhak-Sam གི་སྲུང་སྐྱོབ་སྡེ་ཚན་གྱིས་གནད་དོན་ངེས་བཟུང་ཅིག་ཞིབ་དཔྱད་འབད་དགོ་ན་མ་གཏོགས་ མིང་དང་ཁྱོད་ངོ་ཤེས་བཅུག་པའི་གནས་ཚུལ་ཚུ་མ་བྲི། མི་ཅིག་ཁྱོད་ཀྱི་རྒྱབ་ཁར་འོང་པ་ཅིན་ གསལ་གཞིའི་མགོ་ལུ་ཡོད་པའི་མགྱོགས་པར་ཕྱིར་ཐོན་ལག་ལེན་འཐབ།",
    categoryTitle:
      "ད་རིས་ ཁྱོད་ཀྱིས་ བསམ་འཆར་ག་ཅི་བཟུམ་ཅིག་ བཤད་ནི་ཨིན་ན?",
    required: "དགོས་མཁོ་ཅན།",
    categories: [
      { value: "compliment", label: "བསྟོད་པ་ / ལེགས་ཤོམ་བྱུང་མི།" },
      { value: "suggestion", label: "ཡར་རྒྱས་གཏང་ནིའི་ བསམ་འཆར།" },
      { value: "issue", label: "ཞབས་ཏོག་དང་ ལས་རིམ་གྱི་དཀའ་ངལ།" },
      { value: "question", label: "དྲི་བ་ / བརྡ་དོན་མཁོ་འདོད།" },
      {
        value: "safeguarding",
        label:
          "ཉེན་སྲུང་དང་ འཕྲལ་མཁོའི་ཚ་གྱང་། (གནོད་འཚེ་ བརྙས་བཅོས་ ཡང་ན་ གསང་བ་ཕྱིར་གྱར།)",
      },
    ],
    assistanceTitle: "མི་ཅིག་ལུ་ ད་ལྟོ་སྨན་བཅོས་ཡང་ན་ བདེ་འཇགས་ཀྱི་རོགས་རམ་དགོཔ་ཨིན་ན?",
    assistanceOptions: [
      { value: "yes", label: "ཨིན།" },
      { value: "no", label: "མེན།" },
      { value: "unsure", label: "ངེས་མེད།" },
    ],
    emergencyTitle: "འཕྲལ་དུ་ཉེན་ཁ་ཡོད་ག?",
    emergencyBody:
      "ཁྱོད་ཡང་ན་མི་གཞན་ཅིག་ལུ་ འཕྲལ་དུ་ཉེན་ཁ་ཡོད་པ་ཅིན་ འབྲུག་གི་དང་བླངས་ཞབས་ཏོག་ལུ་འཕྲལ་དུ་འབོ་གནང་། 113 (འགྲིམ་སྲུང་ལས་སྡེ།) 112 (སྨན་ཁང་འཕྲུལ་འཁོར།) ཡང་ན་ 1010 (RENEW / བུམ་དང་ཨ་ལུའི་རོགས་རམ།)།",
    writtenTitle: "ཁྱོད་ཀྱི་བསམ་འཆར་ དྲི་བ་ ཡང་ན་ཚ་གྱང་འོག་ལུ་བཤད་གནང་།",
    writtenHint:
      "དུས་ཚོད་ལེན་ཏེ་བྲིས། ཨིང་སྐད་ རྫོང་ཁ་ ཤར་སྐད་ ལྷོ་མཚམས་སྐད་ ཡང་ན་ཁྱོད་ཀྱི་ས་གནས་ཀྱི་སྐད་ནང་བྲིས་ཆོག།",
    voiceTitle: "ཡིག་ཐོག་ལས་མ་བྲི་བར་ སྐད་ཐོག་ལས་བཤད་ནི་ཨིན་ན? (འདོད་མོས།)",
    voiceHint: "སྐད་འཕྲུལ་གྱི་རིས་དབྱིབས་ལུ་མནན་ཏེ་སྐད་བཟུང་། ཁྱོད་ཀྱི་མིང་མ་སླབ། སྐར་མ་ ༢ ལངམ་ད་ སྐད་བཟུང་ནི་རང་བཞིན་གྱིས་བཀག་འོང་།",
    record: "སྐད་ཀྱི་བརྡ་འཕྲིན་བཟུང་།",
    recordAgain: "སླར་སྐད་བཟུང་།",
    stop: "སྐད་བཟུང་ནི་བཀག།",
    play: "སྐད་བཏང་།",
    deleteRecording: "སྐད་བཏོན།",
    recording: "སྐད་བཟུང་དོ།",
    micError:
      "ང་བཅས་ཀྱིས་ཁྱོད་ཀྱི་སྐད་འཕྲུལ་ལུ་འཛུལ་མ་ཚུགས། བརའུ་ཟར་གྱི་གནང་བ་བརྟག་ཞིབ་འབད་དེ་ སྐད་འཕྲུལ་ལག་ལེན་གྱི་གནང་བ་བྱིན་ཏེ་སླར་ཚོད་ལྟ་འབད།",
    locationTitle:
      "ཁྱོད་ཀྱི་བསམ་འཆར་འདི་ ལས་སྣ་ སྨན་ཁང་ ཡང་ན་རྫོང་ཁག་ག་དང་འབྲེལ་བ་ཡོདཔ་སྨོ? (འདོད་མོས།)",
    chooseLocation: "གདམ་ཁ་གཅིག་གདམ་ཁ་རྐྱབ།",
    locations: [
      { value: "Thimphu", label: "ཐིམ་ཕུ།" },
      { value: "Paro", label: "སྤ་རོ།" },
      { value: "Punakha", label: "སྤུ་ན་ཁ།" },
      { value: "Chukha", label: "ཆུ་ཁ།" },
      { value: "Wangdue Phodrang", label: "དབང་འདུས་ཕོ་བྲང་།" },
      { value: "Trongsa", label: "ཀྲོང་གསར།" },
      { value: "Bumthang", label: "བུམ་ཐང་།" },
      { value: "Mongar", label: "མོང་སྒར།" },
      { value: "Trashigang", label: "བཀྲ་ཤིས་སྒང་།" },
      { value: "Trashiyangtse", label: "བཀྲ་ཤིས་གཡང་རྩེ།" },
      { value: "Lhuentse", label: "ལྷུན་རྩེ།" },
      { value: "Pemagatshel", label: "པདྨ་དགའ་ཚལ།" },
      { value: "Samdrup Jongkhar", label: "བསམ་གྲུབ་ལྗོངས་མཁར།" },
      { value: "Sarpang", label: "གསར་སྤང་།" },
      { value: "Tsirang", label: "རྩི་རང་།" },
      { value: "Dagana", label: "དར་དཀར་ན།" },
      { value: "Samtse", label: "བསམ་རྩེ།" },
      { value: "Haa", label: "ཧཱ།" },
      { value: "Gasa", label: "མགར་ས།" },
      { value: "Zhemgang", label: "གཞལམ་སྒང་།" },
      { value: "online", label: "ཨཱོན་ལའིན་ / རོགས་རམ་ཞབས་ཏོག" },
      { value: "general", label: "སྤྱིར་བཏང་ / ལས་སྣ་གཞན།" },
      { value: "prefer_not", label: "བཤད་མ་དགོ་པས།" },
    ],
    demographicsTitle: "འདོད་མོས་མི་རིགས་གནས་ཚུལ།",
    demographicsNote:
      "དྲི་བ་ ༤ འདི་ཚུ་ག་ར་འདོད་མོས་ཨིན། ཞབས་ཏོག་ཚུ་མི་ག་ར་ལུ་འདྲ་མཉམ་ཐོབ་ནི་ལུ་རོགས་རམ་འབདཝ་ཨིན།",
    ageTitle: "ལོ་ཚོད་སྡེ་ཚན། (འདོད་མོས།)",
    ageOptions: [
      { value: "under_18", label: "༡༨ མ་ལོན།" },
      { value: "18_24", label: "༡༨–༢༤" },
      { value: "25_34", label: "༢༥–༣༤" },
      { value: "35_49", label: "༣༥–༤༩" },
      { value: "50_plus", label: "༥༠ ཡན།" },
      { value: "prefer_not", label: "བཤད་མ་དགོ་པས།" },
    ],
    genderTitle: "ཕོ་མོའི་ངོ་རྟགས། (འདོད་མོས།)",
    genderOptions: [
      { value: "woman_girl", label: "ཨམ་སྲུ་ / བུམོ།" },
      { value: "man_boy", label: "ཕོ་སྐྱེས་ / བུཚ།" },
      { value: "gender_diverse", label: "ཕོ་མོ་གཉིས་ཀའི་ངོ་རྟགས་ / ངོ་རྟགས་སྣ་ཚོགས།" },
      { value: "prefer_not", label: "བཤད་མ་དགོ་པས།" },
    ],
    disabilityTitle:
      "ཁྱོད་རང་ལུ་ནུས་སྟོབས་ཞན་ཁ་ ཡང་ན་མཐོང་ནི་ ཉན་ནི་ འགྱོ་ནི་ ཡང་ན་བརྡ་སྤྲོད་ནི་ལུ་དཀའ་ངལ་ཡོདཔ་ཨིན་ན? (འདོད་མོས།)",
    disabilityOptions: [
      { value: "yes", label: "ཨིན།" },
      { value: "no", label: "མེན།" },
      { value: "prefer_not", label: "བཤད་མ་དགོ་པས།" },
    ],
    communityTitle: "ཁྱོད་ག་ཏེ་སྡོད་མི་ཨིན་ན? (འདོད་མོས།)",
    communityOptions: [
      { value: "urban", label: "ཁྲོམ་སྡེ་ / གྲོང་ཁྱེར།" },
      { value: "rural", label: "གྲོང་གསེབ།" },
      { value: "remote", label: "ཐག་རིང་ / འཛུལ་སྤྱོད་དཀའ་བའི་ས་གནས།" },
      { value: "prefer_not", label: "བཤད་མ་དགོ་པས།" },
    ],
    contactTitle: "ང་བཅས་ཀྱི་སྡེ་ཚན་གྱིས་ལན་བཏབ་དགོ་ག? (འདོད་མོས།)",
    contactHint:
      "འབྲེལ་བའི་གནས་ཚུལ་མ་བྱིན་པར་བཞག་ཆོག། ལན་དགོ་ན་ བདེ་འཇགས་ཀྱི་ཁ་པར་ཨང་ ཝ་ཊཱསི་ཨེཔ་ ཡང་ན་གློག་འཕྲིན་ཁ་བྱང་བྱིན། འབྲེལ་བའི་གནས་ཚུལ་གྱིས་ཁྱོད་ངོ་ཤེས་བཅུག་སྲིད།",
    safeInstructionsTitle: "ཁྱོད་ལུ་འབྲེལ་བ་འཐབ་ཐངས་ཡང་ན་དུས་ཚོད་ག་དེ་སྦེ་ཨིན་ན? (འདོད་མོས།)",
    safeInstructionsHint:
      "དཔེར་ན་ “དགོང་མོ་ ༥ ལས་ཝ་ཊཱསི་ཨེཔ་གཏང་” ཡང་ན་ “སྐད་འཕྲིན་མ་བཞག”།",
    validationError:
      "བསམ་འཆར་གྱི་དབྱེ་ཁག་གདམ་ཁ་རྐྱབ་སྟེ་ ཡིག་ཐོག་བསམ་འཆར་ཡང་ན་སྐད་ཀྱི་བརྡ་འཕྲིན་བྱིན་དགོ།",
    submitError:
      "ཁྱོད་ཀྱི་བསམ་འཆར་བཏང་མ་ཚུགས། ཨིན་ཊར་ནེཊ་འབྲེལ་ལམ་བརྟག་ཞིབ་འབད་དེ་སླར་ཚོད་ལྟ་འབད།",
    submit: "བསམ་འཆར་གཏང་།",
    submitting: "གཏང་དོ་…",
    confirmationTitle: "བསམ་འཆར་གནང་མི་ལུ་བཀྲིན་ཆེ།",
    confirmationBody:
      "ཁྱོད་ཀྱི་འཕྲིན་དོན་བཏང་ཚར་ཡི། ཡར་རྒྱས་གཏང་ནི་ལུ་དུས་ཚོད་བཏོན་གནང་མི་ལུ་བཀྲིན་ཆེ།",
    clearAndExit: "གཙང་སེལ་འབད་དེ་ཕྱིར་ཐོན།",
    returnToSite: "ཝེབ་ས་ཁོངས་གཙོ་བོ་ལུ་ལོག།",
};
void legacyDzongkhaTranslations;

const initialFormValues: FormValues = {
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

function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainder = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainder}`;
}

function FeedbackForm() {
  const { registerClearAction } = useSiteContext();
  const searchParams = useSearchParams();
  const projectSlug = searchParams.get("project") ?? "";
  const [values, setValues] = useState<FormValues>(initialFormValues);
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
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const t = translations;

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
    setValues(initialFormValues);
    setIsRecording(false);
    setRecordingSeconds(0);
    setMicrophoneError(false);
    setSubmissionError(null);
    setSubmissionNotice("");
    setIsSubmitting(false);
  }, [clearRecordingTimer, revokeAudioUrl, stopTracks]);

  const quickExit = useCallback(() => {
    clearFormState();
    window.location.replace("https://google.com");
  }, [clearFormState]);

  useEffect(() => {
    return registerClearAction(clearFormState);
  }, [clearFormState, registerClearAction]);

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
      const mimeType = [
        "audio/webm;codecs=opus",
        "audio/webm",
      ].find((type) => MediaRecorder.isTypeSupported(type));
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
    try {
      let voiceNoteUrl: string | null = null;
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

      const boardEscalation =
        values.category === "safeguarding" &&
        values.involves === "executive_director";
      if (values.category !== "safeguarding") {
        const { error: insertError } = await supabase.from("feedback").insert({
          project_slug: projectSlug || null,
          category: values.category,
          feedback: values.feedback.trim() || null,
          dzongkhag: values.location || null,
          contact: values.contact.trim() || null,
          voice_note_url: voiceNoteUrl,
        }).abortSignal(controller.signal);
        if (insertError) throw insertError;
      }

      const notification = notifyFeedbackByEmail({
        project_slug: projectSlug || null,
        category: values.category,
        involves: values.category === "safeguarding" ? values.involves || null : null,
        feedback: values.feedback.trim() || null,
        dzongkhag: values.location || null,
        contact: values.contact.trim() || null,
        safe_instructions: values.safeInstructions.trim() || null,
        voice_note_url: voiceNoteUrl,
      }, controller.signal);
      if (values.category === "safeguarding") {
        await notification;
      } else {
        void notification.catch((emailError: unknown) => {
          console.error("Feedback email notification request failed", emailError);
        });
      }
      if (values.category === "safeguarding" && !boardEscalation) {
        const { error: insertError } = await supabase.from("feedback").insert({
          project_slug: projectSlug || null,
          category: values.category,
          feedback: values.feedback.trim() || null,
          dzongkhag: values.location || null,
          contact: values.contact.trim() || null,
          voice_note_url: voiceNoteUrl,
        }).abortSignal(controller.signal);
        if (insertError) throw insertError;
      }

      submissionControllerRef.current = null;
      clearFormState();
      setSubmitted(true);
    } catch (submitError) {
      if (!controller.signal.aborted) {
        console.error("Feedback submission failed", submitError);
        setSubmissionError("submit");
      }
    } finally {
      if (submissionControllerRef.current === controller) {
        submissionControllerRef.current = null;
      }
      setIsSubmitting(false);
    }
  };

  const errorMessage =
    submissionError === "validation"
      ? t.validationError
      : submissionError === "submit"
        ? t.submitError
        : submissionError === "endpoint"
          ? t.endpointError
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

  return (
    <main
      id="main-content"
      lang="en"
      className="min-h-screen bg-slate-50 px-3 pb-8 text-slate-900 leading-relaxed sm:px-5 sm:pb-12"
    >
      <div className="mx-auto max-w-2xl">
        {!submitted ? (
          <>
            <RevealOnScroll>
            <header className="px-1 pb-5 pt-7 sm:pt-10">
              <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
                <ShieldAlert aria-hidden="true" className="size-4" />
                AmplifyChange
              </p>
              <h1 className="text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                {t.pageTitle}
              </h1>
              <p className="mt-2 text-base text-slate-600">{t.pageSubtitle}</p>
              {projectSlug && (
                <Link
                  href={`/projects/${encodeURIComponent(projectSlug)}`}
                  className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-teal-800 underline decoration-teal-300 underline-offset-4 hover:text-teal-950 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <ArrowLeft aria-hidden="true" className="size-4" />
                  Back to Project
                </Link>
              )}
            </header>
            <SafeguardingContacts />
            </RevealOnScroll>

            <RevealOnScroll>
            <aside
              aria-labelledby="privacy-title"
              className="mb-5 rounded-2xl border border-[#2874B2] bg-[#F0F7FC] p-5 text-slate-950 shadow-sm sm:p-6"
            >
              <h2
                id="privacy-title"
                className="flex items-start gap-2 text-base font-bold leading-relaxed"
              >
                <ShieldAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
                {t.privacyTitle}
              </h2>
              <p className="mt-2 text-sm leading-relaxed">{t.privacyBody}</p>
            </aside>
            </RevealOnScroll>

            <RevealOnScroll>
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
              aria-busy={isSubmitting}
            >
              <input type="hidden" name="project_slug" value={projectSlug} />
              <section className={sectionClass}>
                <fieldset
                  aria-required="true"
                  aria-invalid={submissionError === "validation" && !values.category}
                  aria-describedby={
                    submissionError === "validation" && !values.category
                      ? "form-error"
                      : undefined
                  }
                >
                  <legend className={labelClass}>
                    <span className="mr-2 text-teal-700">02</span>
                    {t.categoryTitle}
                    <span className="ml-2 text-xs font-medium uppercase tracking-wide text-[#1F5C8E]">
                      {t.required}
                    </span>
                  </legend>
                  <div className="mt-4 grid gap-3">
                    {t.categories.map((category, index) => {
                      const urgent = category.value === "safeguarding";
                      const selected = values.category === category.value;
                      return (
                        <label
                          key={category.value}
                          className={`flex min-h-14 cursor-pointer items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed transition focus-within:ring-4 ${
                            urgent
                              ? selected
                                ? "border-red-600 bg-red-50 text-red-950 ring-red-600/15"
                                : "border-red-300 bg-red-50 text-slate-800 hover:border-red-500 focus-within:ring-red-600/15"
                              : selected
                                ? "border-teal-600 bg-teal-50 text-teal-950 ring-teal-600/15"
                                : "border-slate-200 bg-white text-slate-700 hover:border-teal-400 focus-within:ring-teal-600/15"
                          }`}
                        >
                          <input
                            type="radio"
                            name="category"
                            value={category.value}
                            checked={selected}
                            aria-label={category.label}
                            onChange={() => {
                              updateValue("category", category.value as Category);
                              if (!urgent) {
                                updateValue("assistance", "");
                                updateValue("involves", "");
                              } else {
                                updateValue("involves", "");
                              }
                            }}
                            className="mt-1 size-4 shrink-0 accent-teal-700"
                          />
                          {urgent && (
                            <CircleAlert
                              aria-hidden="true"
                              className={`mt-0.5 size-5 shrink-0 ${selected ? "text-red-700" : "text-[#2874B2]"}`}
                            />
                          )}
                          <span className="font-medium">{category.label}</span>
                          {index === 4 && (
                            <span className="sr-only">
                              Urgent category
                            </span>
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
                          {t.required}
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
                      <legend className={labelClass}>{t.assistanceTitle}</legend>
                      {renderRadioOptions("assistance", t.assistanceOptions, values.assistance, (value) =>
                        updateValue("assistance", value as Assistance)
                      )}
                    </fieldset>
                    <div className="rounded-lg border border-red-200 bg-white p-4 text-sm leading-relaxed text-red-950">
                      <p className="font-bold">{t.emergencyTitle}</p>
                      <p className="mt-1">{t.emergencyBody}</p>
                    </div>
                  </div>
                )}
              </section>

              <section className={sectionClass}>
                <label htmlFor="feedback" className={labelClass}>
                  <span className="mr-2 text-teal-700">03</span>
                  {t.writtenTitle}
                </label>
                <p id="feedback-hint" className={hintClass}>
                  {t.writtenHint}
                </p>
                <textarea
                  id="feedback"
                  name="feedback"
                  rows={5}
                  value={values.feedback}
                  onChange={(event) => updateValue("feedback", event.target.value)}
                  aria-describedby="feedback-hint"
                  className={textInputClass}
                />
              </section>

              <section className={sectionClass}>
                <h2 className={labelClass}>
                  <span className="mr-2 text-teal-700">04</span>
                  {t.voiceTitle}
                </h2>
                <p className={hintClass}>{t.voiceHint}</p>

                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4">
                  {isRecording ? (
                    <>
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-teal-800">
                        <span
                          aria-hidden="true"
                          className="size-2.5 animate-pulse rounded-full bg-teal-700 motion-reduce:animate-none"
                        />
                        {t.recording}
                      </span>
                      <span
                        role="timer"
                        aria-label={`${t.recording}: ${formatTime(recordingSeconds)}`}
                        className="min-w-14 font-mono text-sm tabular-nums text-slate-700"
                      >
                        {formatTime(recordingSeconds)}
                      </span>
                      <button
                        type="button"
                        onClick={stopRecording}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                      >
                        <Square aria-hidden="true" className="size-4 fill-current" />
                        {t.stop}
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={startRecording}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-800"
                      >
                        <Mic aria-hidden="true" className="size-4" />
                        {audioBlob ? t.recordAgain : t.record}
                      </button>
                      {audioUrl && (
                        <>
                          <audio
                            controls
                            src={audioUrl}
                            aria-label={t.play}
                            className="h-11 max-w-full"
                          />
                          <button
                            type="button"
                            onClick={deleteRecording}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                          >
                            <Trash2 aria-hidden="true" className="size-4" />
                            {t.deleteRecording}
                          </button>
                        </>
                      )}
                      {audioBlob && !audioUrl && (
                        <span className="text-sm text-slate-600">{t.play}</span>
                      )}
                    </>
                  )}
                  {microphoneError && (
                    <p role="alert" className="w-full text-sm leading-relaxed text-[#1F5C8E]">
                      {t.micError}
                    </p>
                  )}
                </div>
              </section>

              <section className={sectionClass}>
                <h2 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">05</span>
                  Service, activity and outreach
                </h2>
                <div className="mt-5">
                  <label htmlFor="location" className={labelClass}>
                    {t.locationTitle}
                  </label>
                  <div className="relative">
                    <select
                      id="location"
                      name="location"
                      value={values.location}
                      onChange={(event) => updateValue("location", event.target.value)}
                      className={`${textInputClass} appearance-none pr-10`}
                    >
                      <option value="">{t.chooseLocation}</option>
                      {t.locations.map((option) => (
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
                <h2 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">06</span>
                  {t.demographicsTitle}
                </h2>
                <p className={hintClass}>{t.demographicsNote}</p>
                <fieldset className="mt-5">
                  <legend className={labelClass}>{t.ageTitle}</legend>
                  {renderRadioOptions("age", t.ageOptions, values.age, (value) =>
                    updateValue("age", value)
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>{t.genderTitle}</legend>
                  {renderRadioOptions("gender", t.genderOptions, values.gender, (value) =>
                    updateValue("gender", value)
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>{t.disabilityTitle}</legend>
                  {renderRadioOptions(
                    "disability",
                    t.disabilityOptions,
                    values.disability,
                    (value) => updateValue("disability", value),
                  )}
                </fieldset>
                <fieldset className="mt-5">
                  <legend className={labelClass}>{t.communityTitle}</legend>
                  {renderRadioOptions(
                    "community",
                    t.communityOptions,
                    values.community,
                    (value) => updateValue("community", value),
                  )}
                </fieldset>
              </section>

              <section className={sectionClass}>
                <h2 className="text-base font-bold text-slate-900">
                  <span className="mr-2 text-teal-700">07</span>
                  Optional follow-up
                </h2>
                <label htmlFor="contact" className={`${labelClass} mt-4`}>
                  {t.contactTitle}
                </label>
                <p id="contact-hint" className={hintClass}>
                  {t.contactHint}
                </p>
                <input
                  id="contact"
                  name="contact"
                  type="text"
                  autoComplete="off"
                  value={values.contact}
                  onChange={(event) => {
                    updateValue("contact", event.target.value);
                    if (!event.target.value) {
                      setValues((current) => ({ ...current, safeInstructions: "" }));
                    }
                  }}
                  aria-describedby="contact-hint"
                  className={textInputClass}
                />
                {values.contact.trim().length > 0 && (
                  <div className="mt-5">
                    <label htmlFor="safe-instructions" className={labelClass}>
                      {t.safeInstructionsTitle}
                    </label>
                    <p id="safe-instructions-hint" className={hintClass}>
                      {t.safeInstructionsHint}
                    </p>
                    <input
                      id="safe-instructions"
                      name="safeInstructions"
                      type="text"
                      autoComplete="off"
                      value={values.safeInstructions}
                      onChange={(event) =>
                        updateValue("safeInstructions", event.target.value)
                      }
                      aria-describedby="safe-instructions-hint"
                      className={textInputClass}
                    />
                  </div>
                )}
              </section>

              <SafeguardingProcedures />

              {errorMessage && (
                <div
                  id="form-error"
                  role="alert"
                  aria-live="assertive"
                  className="rounded-xl border border-[#2874B2] bg-[#F0F7FC] p-4 text-sm font-medium leading-relaxed text-[#1F5C8E]"
                >
                  <span className="flex items-start gap-2">
                    <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                    {errorMessage}
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting || isRecording}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#136B36] px-5 py-3 font-bold text-white shadow-sm transition hover:bg-[#0E5229] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E5229] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Send aria-hidden="true" className="size-4" />
                {isSubmitting ? t.submitting : t.submit}
              </button>
            </form>
            </RevealOnScroll>
          </>
        ) : (
          <RevealOnScroll>
          <section className="my-12 rounded-2xl border border-teal-200 bg-white p-7 text-center shadow-sm sm:my-16 sm:p-10">
            <CheckCircle2
              aria-hidden="true"
              className="mx-auto size-14 text-teal-700"
            />
            <h1
              ref={confirmationRef}
              tabIndex={-1}
              className="mt-5 text-2xl font-bold text-slate-950 focus:outline-none sm:text-3xl"
            >
              {t.confirmationTitle}
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-slate-600">{t.confirmationBody}</p>
            {submissionNotice && (
              <p role="status" className="mx-auto mt-4 max-w-lg rounded-xl border border-amber-300 bg-amber-50 p-4 text-left text-sm text-amber-950">
                {submissionNotice}
              </p>
            )}
            <button
              type="button"
              onClick={quickExit}
              className="mt-7 inline-flex min-h-12 items-center justify-center rounded-xl bg-red-600 px-5 py-3 font-bold text-white transition hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
            >
              {t.clearAndExit}
            </button>
          </section>
          </RevealOnScroll>
        )}

      </div>
    </main>
  );
}

export default function FeedbackPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[60vh] place-items-center bg-slate-50 px-4">
          <p className="text-sm font-medium text-slate-600">Loading feedback form…</p>
        </main>
      }
    >
      <FeedbackForm />
    </Suspense>
  );
}
