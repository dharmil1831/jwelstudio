import type { PlanId } from "@/lib/entitlements";

export type TutorialStep = {
  title: string;
  detail: string;
  visual: "upload" | "model" | "formats" | "prompt" | "brand" | "themes" | "selfie" | "video" | "credits";
};

export type PlanTutorial = {
  id: PlanId;
  label: string;
  subtitle: string;
  steps: TutorialStep[];
};

export const PLAN_TUTORIALS: PlanTutorial[] = [
  {
    id: "free",
    label: "Free",
    subtitle: "10 starter credits · try the studio risk-free",
    steps: [
      {
        title: "Start with 10 credits",
        detail:
          "New accounts get 10 credits — enough for image tries plus one AI video try (8 credits).",
        visual: "credits",
      },
      {
        title: "Model & catalog shots",
        detail:
          "Upload one jewelry photo. Generate model wears or clean catalog backgrounds.",
        visual: "model",
      },
      {
        title: "Social-ready sizes",
        detail: "Export WhatsApp and Instagram formats, then download and post.",
        visual: "formats",
      },
      {
        title: "One free video try",
        detail:
          "Open Video, write a prompt, pick a ratio, optional logo — then generate once to experience AI video.",
        visual: "video",
      },
    ],
  },
  {
    id: "silver",
    label: "Silver",
    subtitle: "20 credits / month · expanded looks",
    steps: [
      {
        title: "20 credits each month",
        detail: "Subscribe for 20 generations every month for day-to-day catalog work.",
        visual: "credits",
      },
      {
        title: "Model & background modes",
        detail: "Same studio flow as Free — jewelry photo in, campaign stills out.",
        visual: "model",
      },
      {
        title: "Expanded looks & templates",
        detail: "More model looks and curated model templates for consistent brand photos.",
        visual: "upload",
      },
      {
        title: "WhatsApp & Instagram exports",
        detail: "Download-ready sizes for posts, stories, and catalogs.",
        visual: "formats",
      },
    ],
  },
  {
    id: "gold",
    label: "Gold",
    subtitle: "50 credits · prompts & brand overlays",
    steps: [
      {
        title: "40 + 10 free credits",
        detail: "50 total credits each month for higher volume campaigns.",
        visual: "credits",
      },
      {
        title: "Custom prompt",
        detail: "Write free-text direction so the look matches your brief exactly.",
        visual: "prompt",
      },
      {
        title: "Brand name, logo & grams",
        detail: "Add shop name, logo, watermark, and weight details on finished shots.",
        visual: "brand",
      },
      {
        title: "Festival marketing presets",
        detail: "Quick festive looks for Diwali, wedding season, and sale pushes.",
        visual: "model",
      },
    ],
  },
  {
    id: "platinum",
    label: "Platinum",
    subtitle: "100 credits · themes & selfie try-on",
    steps: [
      {
        title: "80 + 20 free credits",
        detail: "100 total credits for studios that reuse winning looks often.",
        visual: "credits",
      },
      {
        title: "Everything in Gold",
        detail: "Custom prompts, brand overlays, and festival presets stay unlocked.",
        visual: "brand",
      },
      {
        title: "Saved themes",
        detail: "Save a look once, then apply it to new jewelry without rebuilding options.",
        visual: "themes",
      },
      {
        title: "Selfie / own-model try-on",
        detail: "Use a selfie or your own model so pieces look worn by your face.",
        visual: "selfie",
      },
    ],
  },
  {
    id: "diamond",
    label: "Diamond",
    subtitle: "230 credits · full studio + AI video",
    steps: [
      {
        title: "180 + 50 free credits",
        detail: "Highest monthly allotment for teams shipping stills and video together.",
        visual: "credits",
      },
      {
        title: "Full Platinum toolkit",
        detail: "Themes, selfie try-on, brand overlays, and custom prompts included.",
        visual: "themes",
      },
      {
        title: "AI video generation",
        detail:
          "Write a prompt, pick vertical or horizontal, add an optional logo, generate ~12s clips.",
        visual: "video",
      },
      {
        title: "Highest limits",
        detail: "Full feature set for brands that need continuous campaign output.",
        visual: "formats",
      },
    ],
  },
];

export const VIDEO_FEATURE_STEPS: TutorialStep[] = [
  {
    title: "Open Video mode",
    detail: "Choose Video in the studio. Upload a clear jewelry photo first.",
    visual: "upload",
  },
  {
    title: "Write your prompt",
    detail:
      "Describe the ~12s clip — motion, light, and keep the jewelry exact. Example: “slow turntable, soft gold light.”",
    visual: "prompt",
  },
  {
    title: "Pick ratio + logo",
    detail: "Vertical for Reels/Stories, horizontal for YouTube. Optionally upload your shop logo.",
    visual: "formats",
  },
  {
    title: "Generate the clip",
    detail: "Uses 8 credits. Free includes one try; Diamond unlocks ongoing video generation.",
    visual: "video",
  },
];
