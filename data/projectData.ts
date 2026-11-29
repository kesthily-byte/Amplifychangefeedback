/**
 * EDITOR GUIDE
 * This file is the single source of editable project content for the demo site.
 * The activities, dates, counts, photos, and resources below are illustrative
 * placeholders—not verified project reporting. Replace them with approved,
 * consented project information before publishing. Keep private participant
 * details out of this public file.
 *
 * A future Sanity/Decap CMS integration can replace these exported constants
 * with typed CMS queries while preserving the interfaces below.
 */

export type ActivityCategory = "Outreach" | "Training" | "Advocacy" | "Milestone";
export type ActivityStatus = "Upcoming" | "In Progress" | "Completed";
export type GalleryCategory =
  | "Workshops"
  | "Youth Peer Educators"
  | "Community Dialogues";

export interface ProjectMetric {
  label: string;
  value: number;
  suffix: string;
  description: string;
}

export interface ProjectActivity {
  id: string;
  title: string;
  date: string;
  dateLabel: string;
  dzongkhag: string;
  category: ActivityCategory;
  status: ActivityStatus;
  audience: string;
  summary: string;
  details: string;
}

export interface ProjectPhase {
  id: string;
  title: string;
  description: string;
  status: ActivityStatus;
  period: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  alt: string;
  category: GalleryCategory;
  dzongkhag: string;
  imageUrl: string;
}

export interface ProjectResource {
  id: string;
  title: string;
  description: string;
  href: string;
  format: string;
}

export interface HealthService {
  dzongkhag: string;
  service: string;
  note: string;
}

export interface Helpline {
  name: string;
  number: string;
  description: string;
  href: string;
}

export const projectOverview = {
  organization: "Lhak-Sam",
  organizationDzongkha: "ལྷག་བསམ།",
  organizationFullName: "Bhutan Network of People Living with HIV",
  name: "AmplifyChange Strengthening Grant",
  shortName: "Strengthening Grant",
  funder: "AmplifyChange Strengthening Grant",
  location: "Bhutan",
  mission:
    "Lhak-Sam advances sexual and reproductive health and rights (SRHR), reduces stigma, strengthens peer support, and promotes equitable access to health information and services across Bhutan.",
};

// Demonstration figures only. Replace with formally approved grant reporting.
export const projectMetrics: ProjectMetric[] = [
  {
    label: "Overall project progress",
    value: 42,
    suffix: "%",
    description: "Illustrative milestone progress",
  },
  {
    label: "Dzongkhags reached",
    value: 6,
    suffix: " / 20",
    description: "Illustrative geographic reach",
  },
  {
    label: "Community sessions",
    value: 28,
    suffix: "",
    description: "Illustrative sessions held",
  },
  {
    label: "Young people reached",
    value: 640,
    suffix: "+",
    description: "Illustrative participation total",
  },
];

export const projectPhases: ProjectPhase[] = [
  {
    id: "baseline",
    title: "Baseline & community mobilization",
    description:
      "Listen to local priorities, map service pathways, and establish a safe foundation for youth and community participation.",
    status: "Completed",
    period: "Illustrative: Jan–Mar 2026",
  },
  {
    id: "outreach",
    title: "Dzongkhag outreach",
    description:
      "Support youth-friendly SRHR conversations, peer educators, and connections to local health and support services.",
    status: "In Progress",
    period: "Illustrative: Apr–Dec 2026",
  },
  {
    id: "advocacy",
    title: "Policy dialogue & advocacy",
    description:
      "Bring community evidence and youth perspectives into constructive dialogue with service providers and decision-makers.",
    status: "Upcoming",
    period: "Illustrative: Jan–Jun 2027",
  },
  {
    id: "evaluation",
    title: "Learning & evaluation",
    description:
      "Review outcomes with communities, share learning responsibly, and plan for sustainable local ownership.",
    status: "Upcoming",
    period: "Illustrative: Jul–Dec 2027",
  },
];

export const currentActivities: ProjectActivity[] = [
  {
    id: "thimphu-peer",
    title: "Youth peer educator workshop",
    date: "2026-12-10",
    dateLabel: "10 December 2026",
    dzongkhag: "Thimphu",
    category: "Training",
    status: "Upcoming",
    audience: "Young people and peer educators",
    summary:
      "A practical, participatory session on inclusive SRHR information and referral pathways.",
    details:
      "Illustrative event listing. Confirm venue, accessibility arrangements, age requirements, safeguarding focal point, and registration details with the project team before publishing.",
  },
  {
    id: "punakha-clinic",
    title: "Youth-friendly clinic outreach",
    date: "2026-12-16",
    dateLabel: "16 December 2026",
    dzongkhag: "Punakha",
    category: "Outreach",
    status: "Upcoming",
    audience: "Youth, caregivers, and community members",
    summary:
      "Meet local providers and learn where to find respectful, confidential health information.",
    details:
      "Illustrative event listing. Confirm date and service availability directly with local health services before traveling.",
  },
  {
    id: "mongar-dialogue",
    title: "Community dialogue on gender equality",
    date: "2026-12-21",
    dateLabel: "21 December 2026",
    dzongkhag: "Mongar",
    category: "Advocacy",
    status: "Upcoming",
    audience: "Community groups and local partners",
    summary:
      "A facilitated conversation about participation, dignity, and barriers to services.",
    details:
      "Illustrative event listing. Confirm participation arrangements and safe access with the project team.",
  },
];

export const activityUpdates: ProjectActivity[] = [
  {
    id: "peer-learning",
    title: "Peer educators exchange ideas for inclusive outreach",
    date: "2026-11-18",
    dateLabel: "18 November 2026",
    dzongkhag: "Thimphu",
    category: "Training",
    status: "Completed",
    audience: "Youth peer educators",
    summary:
      "Participants discussed how to make health information welcoming and easier to access.",
    details:
      "Illustrative update. Replace with a verified summary that has been reviewed for privacy and participant consent.",
  },
  {
    id: "clinic-connections",
    title: "Community members map local support pathways",
    date: "2026-10-29",
    dateLabel: "29 October 2026",
    dzongkhag: "Punakha",
    category: "Outreach",
    status: "Completed",
    audience: "Community members",
    summary:
      "A community session explored where people can seek health information and support.",
    details:
      "Illustrative update. Verify service details and avoid sharing personal stories without informed consent.",
  },
  {
    id: "local-partners",
    title: "Partners identify priorities for respectful services",
    date: "2026-10-12",
    dateLabel: "12 October 2026",
    dzongkhag: "Mongar",
    category: "Advocacy",
    status: "Completed",
    audience: "Local partners and service providers",
    summary:
      "Local perspectives informed a shared discussion about access and inclusion.",
    details:
      "Illustrative update. Replace with a project-approved account before publishing.",
  },
  {
    id: "project-launch",
    title: "Community project mobilization begins",
    date: "2026-09-20",
    dateLabel: "20 September 2026",
    dzongkhag: "Thimphu",
    category: "Milestone",
    status: "Completed",
    audience: "Youth groups and community organizations",
    summary:
      "Initial listening sessions introduced the project and invited local priorities.",
    details:
      "Illustrative milestone. Confirm the date, locations, and approved project description before use.",
  },
];

// Replace these stock-image URLs with photographs cleared for public use and
// accompanied by valid informed consent. Never add identifiable sensitive data.
export const galleryItems: GalleryItem[] = [
  {
    id: "workshop-circle",
    title: "Learning together",
    caption: "A welcoming space for shared learning and questions.",
    alt: "Participants seated in a circle during a community learning session.",
    category: "Workshops",
    dzongkhag: "Thimphu",
    imageUrl:
      "https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "peer-educators",
    title: "Youth-led conversations",
    caption: "Peer educators help make information easier to access.",
    alt: "Young adults collaborating around a table in a bright room.",
    category: "Youth Peer Educators",
    dzongkhag: "Punakha",
    imageUrl:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "community-dialogue",
    title: "Community voices",
    caption: "Local perspectives help shape respectful services.",
    alt: "Community members taking part in a group discussion.",
    category: "Community Dialogues",
    dzongkhag: "Mongar",
    imageUrl:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "skills-workshop",
    title: "Building confidence",
    caption: "Practical activities support peer learning.",
    alt: "A small group working together during an interactive workshop.",
    category: "Workshops",
    dzongkhag: "Thimphu",
    imageUrl:
      "https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "youth-dialogue",
    title: "Young people leading",
    caption: "Youth participation is central to lasting change.",
    alt: "Young people sharing ideas during a facilitated discussion.",
    category: "Youth Peer Educators",
    dzongkhag: "Punakha",
    imageUrl:
      "https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "community-circle",
    title: "Listening with care",
    caption: "Dialogue creates room for different experiences.",
    alt: "People sitting together outdoors at a community gathering.",
    category: "Community Dialogues",
    dzongkhag: "Mongar",
    imageUrl:
      "https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=1200&q=80",
  },
];

export const projectResources: ProjectResource[] = [
  {
    id: "srhr-guide",
    title: "Youth-friendly SRHR guide",
    description:
      "A placeholder for an approved, accessible guide to sexual and reproductive health and rights.",
    href: "/resources/youth-srhr-guide.pdf",
    format: "PDF placeholder",
  },
  {
    id: "consent-guide",
    title: "Consent, respect & healthy relationships",
    description:
      "A placeholder for youth-friendly information on consent and respectful relationships.",
    href: "/resources/consent-and-respect-guide.pdf",
    format: "PDF placeholder",
  },
  {
    id: "support-guide",
    title: "Finding support and care",
    description:
      "A placeholder for verified local referrals and confidential support options.",
    href: "/resources/finding-support-guide.pdf",
    format: "PDF placeholder",
  },
];

// Verify each provider and service location with official local sources.
const dzongkhags = [
  "Bumthang",
  "Chukha",
  "Dagana",
  "Gasa",
  "Haa",
  "Lhuentse",
  "Mongar",
  "Paro",
  "Pemagatshel",
  "Punakha",
  "Samdrup Jongkhar",
  "Samtse",
  "Sarpang",
  "Thimphu",
  "Trashigang",
  "Trashiyangtse",
  "Trongsa",
  "Tsirang",
  "Wangdue Phodrang",
  "Zhemgang",
];

export const healthServices: HealthService[] = [
  {
    dzongkhag: "All Dzongkhags",
    service: "Local health centre or hospital",
    note: "Contact your nearest health facility to confirm youth-friendly services and hours.",
  },
  ...dzongkhags.map((dzongkhag) => ({
    dzongkhag,
    service: "Local health centre or hospital",
    note: "Ask the local provider to confirm current SRHR services, confidentiality, hours, and referrals.",
  })),
];

export const helplines: Helpline[] = [
  {
    name: "Police",
    number: "113",
    description: "For police assistance and urgent safety concerns.",
    href: "tel:113",
  },
  {
    name: "Ambulance",
    number: "112",
    description: "For urgent medical emergencies.",
    href: "tel:112",
  },
  {
    name: "RENEW Helpline",
    number: "1010",
    description: "Support for women and children; check current availability.",
    href: "tel:1010",
  },
  {
    name: "Child Helpline",
    number: "1098",
    description: "Support for children; check current availability.",
    href: "tel:1098",
  },
];
