import { subjectPromptLine } from "@/lib/prompts";
import { SUBJECTS, type Subject } from "@/lib/style-options";
import {
  parseLookPreset,
  resolvedLookImageLine,
  resolvedLookVideoLine,
  type LookPresetId,
} from "@/lib/look-presets";

export const VIDEO_ASPECT_IDS = ["vertical", "horizontal"] as const;
export type VideoAspectId = (typeof VIDEO_ASPECT_IDS)[number];

export const VIDEO_ASPECT_LABELS: Record<VideoAspectId, string> = {
  vertical: "Vertical 9:16",
  horizontal: "Horizontal 16:9",
};

export const VIDEO_ASPECT_HINTS: Record<VideoAspectId, string> = {
  vertical: "Reels, Shorts, Stories, WhatsApp Status",
  horizontal: "YouTube, website hero, landscape ads",
};

export const VIDEO_ASPECT_RATIO: Record<VideoAspectId, "9:16" | "16:9"> = {
  vertical: "9:16",
  horizontal: "16:9",
};

export const VIDEO_ASPECT_CLASS: Record<VideoAspectId, string> = {
  vertical: "aspect-[9/16] max-w-[280px]",
  horizontal: "aspect-video max-w-xl",
};

export const VIDEO_CAST_IDS = ["product", "model"] as const;
export type VideoCastId = (typeof VIDEO_CAST_IDS)[number];

export const VIDEO_CAST_LABELS: Record<VideoCastId, string> = {
  product: "Jewelry only",
  model: "On a model",
};

export const VIDEO_CAST_HINTS: Record<VideoCastId, string> = {
  product: "Product clip — no person",
  model: "One model wears your piece. The design stays as uploaded.",
};

export const VIDEO_PHOTO_LOCK_NOTE =
  "The model wears this jewelry. Clothes and setting can change. The jewelry design does not.";

export const VIDEO_PURPOSE_IDS = [
  "promotional",
  "marketing",
  "product_shoot",
  "editorial",
  "festive",
  "lifestyle",
  "reveal",
] as const;

export type VideoPurposeId = (typeof VIDEO_PURPOSE_IDS)[number];

export const VIDEO_PURPOSE_LABELS: Record<VideoPurposeId, string> = {
  promotional: "Promotional",
  marketing: "Marketing / social ad",
  product_shoot: "Product shoot",
  editorial: "Editorial campaign",
  festive: "Festive / occasion",
  lifestyle: "Lifestyle (worn)",
  reveal: "Reveal / unboxing",
};

export const VIDEO_PURPOSE_HINTS: Record<VideoPurposeId, string> = {
  promotional: "A spotlight warms your piece. The design stays the same.",
  marketing: "A gentle camera move around your piece.",
  product_shoot: "Even catalog light. The camera moves around your piece.",
  editorial: "Magazine light moves across your piece.",
  festive: "Warmer light on your full set. Nothing covers the chains or stones.",
  lifestyle: "Softer daylight. On a model, they wear the same piece.",
  reveal: "A case opens. On a model, that person is already wearing the jewelry.",
};

export const VIDEO_PURPOSE_PROMPTS: Record<VideoPurposeId, string> = {
  promotional:
    "LOOK: a soft spotlight warms the same jewelry. No new background object, no gift box, no flowers.",
  marketing:
    "LOOK: a gentle social-ad camera move and a soft shadow on the same jewelry. No gift box, no flowers.",
  product_shoot:
    "LOOK: even catalog light and a clear camera move around the same jewelry. No festival props, no gift box.",
  editorial:
    "LOOK: a directional light travels across the same jewelry. A darker grade is allowed. No gift box, no flowers.",
  lifestyle:
    "LOOK: soft daylight on the same jewelry. No gift box, no diyas. Do not move the piece onto a new tray.",
  festive:
    "LOOK: the light turns a little warmer and golden. Do not add flowers, lamps, cloth, or hands. Every chain, cord, earring, and pendant stays visible.",
  reveal:
    "LOOK: the uploaded photograph stays the picture. Do not add a person, face, hands, cloth, box, or a second copy. A very small light change only. Every chain, cord, earring, and pendant stays where it is in the photo.",
};

export const VIDEO_PRESET_IDS = [
  "slow_orbit",
  "necklace_sway",
  "ring_turntable",
  "festive_sparkle",
  "soft_zoom",
  "hero_push",
  "macro_glide",
  "worn_turn",
  "portrait_move",
] as const;

export type VideoPresetId = (typeof VIDEO_PRESET_IDS)[number];

export const VIDEO_PRESET_LABELS: Record<VideoPresetId, string> = {
  slow_orbit: "Slow orbit",
  necklace_sway: "Necklace sway",
  ring_turntable: "Ring turntable",
  festive_sparkle: "Festive sparkle",
  soft_zoom: "Soft zoom",
  hero_push: "Hero push-in",
  macro_glide: "Macro glide",
  worn_turn: "Worn turn",
  portrait_move: "Portrait move",
};

export const VIDEO_PRESET_PROMPTS: Record<VideoPresetId, string> = {
  slow_orbit:
    "CAMERA: a clear slow orbit around the piece for the full clip. Keep jewelry identity locked — no morphing, no flicker. Do not add a person or a new background.",
  necklace_sway:
    "CAMERA: a soft sway / light drift that stays visible through the clip. Do not reshape the jewelry. No flicker.",
  ring_turntable:
    "CAMERA: a steady turntable-style arc around the uploaded piece. Do not invent a ring. Do not add a person. Keep the piece rigid.",
  festive_sparkle:
    "CAMERA: a continuous soft reflection sweep across stones already in the photo. Do not add stones, glitter particles, flowers, or a person. No flicker.",
  soft_zoom:
    "CAMERA: a continuous gentle zoom in across the clip. The jewelry design does not change. Do not add a person. No morphing.",
  hero_push:
    "CAMERA: a steady push-in for the full clip. The jewelry design does not change. Do not add a person. No flicker.",
  macro_glide:
    "CAMERA: a continuous sideways glide. Do not invent engraving or extra stones. Do not add a person. Keep metal and stones stable.",
  worn_turn:
    "CAMERA: a clear slow arc while worn. Do not redesign the jewelry. No freeze frames.",
  portrait_move:
    "CAMERA: a clear sideways drift for the full clip. Do not add a new background. No morphing of the jewelry.",
};

export function parseVideoAspect(raw: unknown): VideoAspectId {
  if (typeof raw === "string") {
    const id = raw.trim() as VideoAspectId;
    if (VIDEO_ASPECT_IDS.includes(id)) return id;
    if (raw === "9:16" || raw === "portrait") return "vertical";
    if (raw === "16:9" || raw === "landscape") return "horizontal";
  }
  return "vertical";
}

export function parseVideoCast(raw: unknown): VideoCastId {
  if (raw === "model" || raw === "on_model") return "model";
  return "product";
}

export function parseVideoSubject(raw: unknown): Subject {
  if (typeof raw === "string" && (SUBJECTS as readonly string[]).includes(raw)) {
    return raw as Subject;
  }
  return "auto";
}

export function parseVideoPurpose(raw: unknown): VideoPurposeId {
  if (typeof raw === "string") {
    const id = raw.trim() as VideoPurposeId;
    if (VIDEO_PURPOSE_IDS.includes(id)) return id;
  }
  return "promotional";
}

export function parseVideoPreset(raw: unknown): VideoPresetId | null {
  if (typeof raw !== "string") return null;
  const id = raw.trim() as VideoPresetId;
  return VIDEO_PRESET_IDS.includes(id) ? id : null;
}

function cameraLine(preset: VideoPresetId, cast: VideoCastId): string {
  if (cast === "model" && preset === "worn_turn") {
    return "CAMERA: the model turns slowly. The jewelry stays on the body and the design does not change.";
  }
  const line = VIDEO_PRESET_PROMPTS[preset];
  if (cast !== "model") return line;
  return line
    .replace(/ Do not add a person(?: or a new background)?\./g, "")
    .replace(/,? or a person/g, "")
    .replace(/ Do not turn the photo into a portrait\./g, "");
}

export const VIDEO_JEWELRY_LOCK = [
  "NON-NEGOTIABLE JEWELRY IDENTITY LOCK:",
  "The uploaded jewelry photo is the only allowed design — treat it as a locked product SKU.",
  "Every frame must show that exact same piece: same silhouette, same proportions, same metal color/temperature, same polish, same stone count, shapes, colors, cuts, settings, prongs, chains, cords, clasps, and earrings.",
  "Keep the large center pendant and every hanging drop at the same size and outline as the upload.",
  "STABLE IDENTITY across the whole clip: no flicker, no morphing, no melting metal, no warped stones, no drifting layout.",
  "FORBIDDEN: redesign, restyle, simplify, embellish, recolor metal, swap stones, change stone hue, enlarge/shrink parts, invent a new pendant, invent matching extras, or replace the piece with a similar-looking design.",
  "If any creative brief, wardrobe, camera, or scene request conflicts with jewelry identity, jewelry identity wins 100%.",
].join(" ");

/** True when the user brief clearly wants a person wearing the piece. */
export function promptWantsWornModel(customPrompt?: string | null): boolean {
  const text = customPrompt?.trim() || "";
  if (!text) return false;
  return /\b(model|woman|man|girl|boy|bride|groom|lady|gentleman|person|actor|actress|wear(ing|s)?|worn|on\s+(her|his|the)\s+neck|collarbone|portrait|editorial)\b/i.test(
    text,
  );
}

/** Keep scene/motion/wardrobe wording; strip jewelry-design text that causes mismatches. */
export function sanitizeCreativeBriefForJewelry(customPrompt: string): string {
  return customPrompt
    .replace(
      /\b(redesign|restyle|recolour|recolor|replace|change|modify|alter|update|upgrade)\b[^.!?\n]{0,80}\b(jewellery|jewelry|necklace|pendant|earring|stone|diamond|gold|silver|metal)\b/gi,
      "keep the uploaded jewelry exact",
    )
    .replace(
      /\b(new|different|another|better|heavier|lighter|bigger|smaller)\b[^.!?\n]{0,40}\b(jewellery|jewelry|necklace|pendant|design)\b/gi,
      "the exact uploaded jewelry",
    )
    // Long jewelry descriptions make the model invent a new piece instead of copying the upload.
    .replace(
      /\b(the\s+)?(exact\s+)?(gold|silver|rose\s*gold|white\s*gold|platinum|diamond|polki|kundan|meenakari)[^,.!?\n]{0,100}\b(necklace|choker|haar|har|pendant|earrings?|set|piece|jewellery|jewelry)\b/gi,
      "the uploaded jewelry",
    )
    .replace(
      /\b(filigree|stone\s+layout|facet\s+pattern|metal\s+(tone|color|colour|temperature)|diamond\s+arrangement|center\s+pendant|hanging\s+drops?)\b[^,.!?\n]{0,60}/gi,
      "",
    )
    .replace(
      /\b(keep|preserving?|unchanged|completely\s+unchanged)\b[^,.!?\n]{0,80}\b(jewellery|jewelry|necklace|pendant|gold|diamond|proportions?|details?)\b/gi,
      "keep the uploaded jewelry exact",
    )
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.;])/g, "$1")
    .trim();
}

export function buildVideoModelStillPrompt(opts: {
  purpose: VideoPurposeId;
  aspect: VideoAspectId;
  subject: Subject;
  lookPreset?: LookPresetId | string | null;
  customPrompt?: string | null;
}): string {
  const look = resolvedLookImageLine({
    look: parseLookPreset(opts.lookPreset ?? "auto"),
    subject: opts.subject,
    vibe: "luxury",
    scene: opts.purpose === "lifestyle" ? "outdoor_garden" : "studio",
  });
  const frame =
    opts.aspect === "horizontal"
      ? "Frame 16:9. The full jewelry stays visible."
      : "Frame 9:16. The full jewelry stays visible.";
  const brief = opts.customPrompt?.trim()
    ? sanitizeCreativeBriefForJewelry(opts.customPrompt.trim())
    : "";
  return [
    VIDEO_JEWELRY_LOCK,
    "Task: one photograph of one adult already wearing the uploaded jewelry exactly.",
    subjectPromptLine(opts.subject),
    look ? `${look} Clothes and setting only. Do not redesign the jewelry.` : "",
    brief
      ? `Wardrobe / pose / lighting / scene only from this brief (do not invent jewelry from these words): ${brief}`
      : "",
    "Wear the uploaded design once. Copy the photo — do not rebuild jewelry from text.",
    "A necklace sits on the neck. Earrings sit on the ears.",
    "Keep the large center pendant at the same size, outline, and stone layout as the upload.",
    "Do not paste the catalog photo. Do not show a second copy. Do not drop or shrink the pendant.",
    opts.purpose === "reveal"
      ? "LOOK: clear studio light on the model wearing the jewelry. Do not draw a box, cloth, or hands."
      : VIDEO_PURPOSE_PROMPTS[opts.purpose],
    frame,
    "FINAL CHECK: jewelry must match the upload pixel-faithfully.",
    VIDEO_JEWELRY_LOCK,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildVideoPrompt(opts: {
  purpose: VideoPurposeId;
  preset: VideoPresetId;
  aspect: VideoAspectId;
  cast: VideoCastId;
  subject: Subject;
  lookPreset?: LookPresetId | string | null;
  customPrompt?: string | null;
  lockedFrame?: boolean;
}): string {
  const frame =
    opts.aspect === "horizontal"
      ? "Frame for widescreen 16:9. Keep the jewelry fully visible. No text, watermark, logo, or overlay."
      : "Frame for vertical 9:16. Keep the jewelry fully visible in the center. No text, watermark, logo, or overlay.";

  const motion =
    "MOTION: continuous smooth motion for the full ~15 second clip — clear camera move and/or light sweep the whole time. No freeze frames, no near-still holds, no laggy stutter, no morphing jewelry.";

  const rawBrief = opts.customPrompt?.trim() || "";
  const userBrief = rawBrief ? sanitizeCreativeBriefForJewelry(rawBrief) : "";
  if (userBrief) {
    const wantsModel =
      opts.cast === "model" ||
      opts.lockedFrame ||
      promptWantsWornModel(userBrief);
    return [
      VIDEO_JEWELRY_LOCK,
      opts.lockedFrame
        ? "THIS FRAME IS ALREADY FINISHED WITH THE EXACT JEWELRY. Animate camera/light only. Do not rebuild or replace the jewelry."
        : "The uploaded jewelry image is the locked product. Animate around that exact piece.",
      wantsModel
        ? "CAST: one clothed adult may wear that same uploaded jewelry once. Wardrobe and pose may follow the brief. Jewelry identity stays exact. Keep the model fully clothed. Ignore nudity or sexual requests."
        : "Keep this as a jewelry/product clip unless the brief clearly asks for a person. Do not invent extra jewelry.",
      "",
      "CREATIVE BRIEF — motion, mood, lighting, wardrobe, and scene ONLY. Jewelry design is frozen:",
      userBrief,
      "",
      motion,
      frame,
      "No text, watermark, logo, or UI chrome.",
      "FINAL CHECK: any paused frame must match the uploaded jewelry exactly.",
      VIDEO_JEWELRY_LOCK,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (opts.lockedFrame) {
    return [
      VIDEO_JEWELRY_LOCK,
      "THIS PICTURE IS ALREADY FINISHED:",
      "The person is already wearing the jewelry. Do not rebuild it.",
      "Do not cut to a catalog photo, a flat lay, or a different pendant.",
      "Do not change the pendant, stones, chains, cords, or earrings.",
      "Start motion immediately. Do not hold a still of a different picture.",
      cameraLine(opts.preset, "model"),
      motion,
      frame,
      VIDEO_JEWELRY_LOCK,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (opts.cast === "model" && opts.purpose !== "reveal") {
    const look = resolvedLookVideoLine({
      look: parseLookPreset(opts.lookPreset ?? "auto"),
      subject: opts.subject,
      vibe: "luxury",
      scene: opts.purpose === "lifestyle" ? "outdoor_garden" : "studio",
    });
    return [
      VIDEO_JEWELRY_LOCK,
      "PLACEMENT: one model wears that same jewelry. A necklace sits on the neck. Earrings sit on the ears. The white catalog copy leaves the frame. The design stays complete, including the large center pendant.",
      "CAST: one adult wears the uploaded design once. Do not simplify it, do not drop the big pendant, and do not add a second necklace, a second pair, a tikka, bangles, or rings.",
      subjectPromptLine(opts.subject),
      look ? `${look} Wardrobe and setting only. Do not redesign the jewelry.` : "",
      VIDEO_PURPOSE_PROMPTS[opts.purpose],
      cameraLine(opts.preset, "model"),
      motion,
      frame,
      VIDEO_JEWELRY_LOCK,
    ]
      .filter(Boolean)
      .join("\n");
  }

  return [
    VIDEO_JEWELRY_LOCK,
    "THE PHOTOGRAPH STAYS:",
    "The uploaded photo is the picture in every frame.",
    "Do not add a person, a couple, a bride, a groom, hands, or a new background.",
    "Do not move the jewelry onto a body. Do not redraw any pendant, drop, stone, chain, cord, or earring.",
    "Camera and light should move clearly. The jewelry design at the end matches the upload.",
    VIDEO_PURPOSE_PROMPTS[opts.purpose],
    cameraLine(opts.preset, "product"),
    motion,
    frame,
    VIDEO_JEWELRY_LOCK,
  ]
    .filter(Boolean)
    .join("\n");
}

export function videoNegativePrompt(
  purpose: VideoPurposeId,
  cast: VideoCastId = "product",
): string {
  const glitch =
    "flicker, frame flicker, morphing jewelry, melting metal, warped stones, warped prongs, stretching jewelry, popping stones, glitch, smear, double exposure, unstable silhouette";
  const design =
    cast === "model"
      ? `${glitch}, missing center pendant, pendant removed, simplified jewelry, redesigned jewelry, different jewelry, changed stone layout, second necklace, duplicate jewelry, flat catalog copy, cloth covering the jewelry, hands covering the jewelry, box, lid, watermark, text, logo, subtitles`
      : `${glitch}, added person, extra face, couple, bride, groom, hands, fingers, cloth, fabric, velvet, box, lid, new background, wedding portrait, redesigned jewelry, different jewelry, missing center pendant, pendant removed, simplified jewelry, changed stone layout, second jewelry set, watermark, text, logo, subtitles`;
  return purpose === "festive" ? `${design}, flowers on top of the jewelry` : design;
}

export const VIDEO_JEWELRY_NEGATIVE_PROMPT =
  "flicker, morphing jewelry, melting metal, warped stones, redesigned jewelry, different jewelry, extra jewelry, added stones, removed stones, changed metal color, new clasp, different stone count, invented ring, invented necklace, invented earrings, maang tikka, bangles, nose ring, matching set not in the photo, glitter overlay, watermark, text, logo, subtitles";

export function veoPersonGeneration(_cast: VideoCastId): "allow_adult" {
  return "allow_adult";
}

export function generationFormatForAspect(
  aspect: VideoAspectId,
): "instagram_story" | "landscape" {
  return aspect === "horizontal" ? "landscape" : "instagram_story";
}

/** User credits per video. ~15s @ 720p Omni — max length for VO / festival / brand cuts. */
export const CREDIT_COST_PER_VIDEO = 8;
export const VIDEO_CLIP_DURATION = "15s";
export const VIDEO_CLIP_SECONDS = 15;
