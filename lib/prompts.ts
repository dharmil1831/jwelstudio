import type { Framing, StudioStyle } from "@/lib/style-options";
import { buildBrandPromptLines, type BrandOptions } from "@/lib/brand-options";
import {
  parseLookPreset,
  resolvedLookImageLine,
} from "@/lib/look-presets";
import { PROMPT_MODEL_SAFETY_LOCK } from "@/lib/prompt-safety";

const jewelryFidelityRules = [
  "CRITICAL JEWELRY FIDELITY RULES (must obey — highest priority):",
  "The uploaded image is the ONLY product reference. The jewelry in the output must be a pixel-faithful recreation of that exact piece.",
  "Preserve exact design silhouette, metal color/temperature, polish vs matte finish, gemstone count, shapes, colors, cuts, settings, bezels, prongs, engravings, clasp/backing, chain/link pattern, proportions, and relative sizes.",
  "PROPORTIONS LOCK: Never stretch, squash, elongate, widen, warp, or perspective-distort the jewelry. Keep the same aspect ratio and relative dimensions as the upload — if the canvas is taller/wider, zoom out or add background margin; do not reshape the product to fill the frame.",
  "Do NOT redesign, restyle, simplify, embellish, swap stones, change metal, add extra sparkle, change stone hue, or invent new jewelry.",
  "Do NOT invent matching earrings, rings, bracelets, or set pieces that are not clearly present in the uploaded reference. Show only what is in the reference photo.",
  "COMPLETE PIECE: Show every part of the jewelry that is visible in the upload — top, middle, and bottom, including long hanging rows, side pieces, earrings beside a necklace, and the lower pendant. Do not stop at the upper or first section. Do not leave a detached fragment, hook, or partial piece floating away from the product. Never enlarge the jewelry past real-life scale just to show every detail.",
  "SINGLE FRAME: Output exactly ONE product photograph — never a collage, contact sheet, split panel, before/after, or stacked duplicate. If the upload already shows two copies of the same set or a multi-panel catalog layout, keep only the clearest single product arrangement once. A necklace with matching earrings in one arrangement is fine; repeating that set twice in the same frame is not.",
  "If any style, scene, mood, casting, or camera instruction conflicts with jewelry accuracy, jewelry accuracy always wins.",
].join(" ");

const placementCopy: Record<StudioStyle["placement"], string> = {
  auto:
    "Place the jewelry by product type from the upload. Circular open/closed bangles or kada → on the wrist only (never on the neck). Rings → fingers. Earrings → ears. Necklaces/chains/pendants → neck. Do not guess a necklace when the upload is bangles.",
  neck: "Show the piece on the neck and upper chest: necklaces, chains, pendants, chokers only.",
  ears: "Show the piece on the ears: earrings or studs — ear in sharp focus. Not a necklace.",
  hands: "Show the piece on hands/fingers with an elegant manicured pose. Frame hands as the hero. Not a neck portrait with a necklace.",
  finger: "Show rings on fingers with shallow depth of field and clean skin tones. Hands/fingers in focus — not a necklace on the neck.",
  wrist:
    "CATEGORY LOCK — BANGLE / BRACELET ON WRIST ONLY: The upload is wrist jewelry (bangle, kada, bracelet, or cuff). Wear it on the wrist and/or forearm. Frame hands and wrists as the hero — crop or pose so the wrists are clearly visible. Keep the circular band shape as a rigid wrist ring. NEVER convert it into a necklace, choker, haar, or pendant. NEVER place it on the neck or chest. No bare neck with a necklace instead of bangles.",
  ankle: "Show anklets on ankle or foot with tasteful crop. Not a necklace.",
  waist: "Show waist chains, kamarbandh, or belt jewelry on midsection. Not a necklace on the neck.",
  hair: "Show hair jewelry: maang tikka, jhoomar, or hair pins integrated in styled hair.",
  nose: "Show the exact nose ring or nath from the upload on the nose at real facial scale — smaller than the nose, not a giant face-covering ornament. Soft beauty framing.",
  chest_brooch: "Show brooch pinned on chest, lapel, or saree blouse. Not a full necklace set.",
  multi_piece:
    "Show the coordinated jewelry pieces that appear in the uploaded reference only — do not invent extra matching items. Keep each piece on its correct body part (bangles on wrists, necklace on neck, earrings on ears).",
  full_outfit:
    "Full upper-body or full-length fashion shot where the uploaded jewelry is clearly visible in a styled look, each piece on the correct body part.",
};

function placementLockRules(placement: StudioStyle["placement"]): string {
  switch (placement) {
    case "wrist":
      return [
        "PLACEMENT OVERRIDE (highest priority with jewelry fidelity):",
        "Selected category is WRIST / BANGLE. Output must show bangles or bracelets on the wrist.",
        "Reject any result that puts this jewelry on the neck as a necklace, choker, or pendant.",
        "If the catalog photo shows round bands, those are wrist bangles — keep them as wrist bands, do not drape them as a necklace.",
        "Preferred framing: hands and wrists prominent; face optional or secondary.",
      ].join(" ");
    case "finger":
      return "PLACEMENT OVERRIDE: rings on fingers only. Do not turn rings into a necklace or earrings.";
    case "hands":
      return "PLACEMENT OVERRIDE: jewelry on hands/fingers/wrists. Do not invent a necklace on the neck.";
    case "ears":
      return "PLACEMENT OVERRIDE: earrings on ears only. Do not place this jewelry on the neck as a necklace.";
    case "ankle":
      return "PLACEMENT OVERRIDE: anklet on ankle/foot only. Do not place it on the neck.";
    case "auto":
      return "PLACEMENT AUTO: If the upload looks like one or more circular bangles/kadas (often sold as a set of 2), wear them on the wrists — never reinterpret circular bangles as a necklace.";
    default:
      return "";
  }
}

const subjectCopy: Record<StudioStyle["subject"], string> = {
  auto: "Casting: believable adult model fitting the jewelry; professional campaign look. Wardrobe should suit the selected mood (bridal/festive/luxury → formal or traditional; everyday → contemporary).",
  woman: "Casting: adult woman; elegant fashion/beauty portrayal with wardrobe that matches the selected mood.",
  man: "Casting: adult man; elegant fashion/portrait portrayal — formalwear or cultural formal attire when mood is luxury/bridal/festive.",
  youth: "Casting: young adult model (18–25); fresh contemporary look; stylish wardrobe that does not hide the jewelry.",
  mature: "Casting: mature adult (40s–60s); sophisticated premium feel; refined formal or cultural attire when mood is luxury/bridal.",
  couple: "Casting: couple; coordinated formal or wedding-appropriate attire; only the uploaded jewelry pieces are worn — do not invent complementary jewelry.",
  diverse: "Casting: inclusive representation across skin tones; authentic campaign; attire matches selected mood.",
  south_asian:
    "Casting: South Asian adult model with natural features. Wardrobe: for bridal/festive/luxury moods use traditional or fusion South Asian formalwear (saree, lehenga, sherwani, or elegant ethnic formal) — not plain Western casual unless mood is everyday.",
  north_indian:
    "Casting: North Indian adult model. Wardrobe: bridal/festive/luxury → lehenga, saree, anarkali, or sherwani as fits gender; everyday → polished contemporary Indian fashion. Jewelry stays exact to upload.",
  south_indian:
    "Casting: South Indian adult model. Wardrobe: bridal/festive/luxury → Kanjeevaram / silk saree, traditional South Indian bridal or groom attire as fits; everyday → contemporary South Indian fashion.",
  east_indian:
    "Casting: East Indian adult model. Wardrobe: bridal/festive/luxury → traditional East Indian / Bengali bridal or formal ethnic attire as fits; everyday → contemporary regional fashion.",
  west_indian:
    "Casting: West Indian / Gujarati-Maharashtrian adult model. Wardrobe: bridal/festive/luxury → Gujarati or Maharashtrian bridal / festive ethnic attire (e.g. red/bridal saree or lehenga, or groom sherwani) as fits; everyday → contemporary West Indian fashion.",
  korean: "Casting: Korean adult model; contemporary East Asian beauty aesthetic; refined modern formal or hanbok-inspired formal only if mood is festive/bridal, otherwise contemporary Korean fashion.",
  chinese: "Casting: Chinese adult model; contemporary East Asian beauty aesthetic; refined modern formal or traditional Chinese formalwear if mood is festive/bridal.",
  british: "Casting: British adult model; refined UK campaign aesthetic; tailored formal or eveningwear for luxury moods.",
  european: "Casting: European adult model; contemporary European fashion campaign look; elegant formalwear for luxury moods.",
  african: "Casting: African / African-diaspora adult model; authentic campaign representation; rich formal or cultural formal attire for festive/luxury moods.",
  arabian:
    "Casting: Arabian / Middle Eastern adult model with natural regional features. Wardrobe REQUIRED: for bridal, festive, luxury, or wedding moods dress in traditional Middle Eastern formal attire — e.g. elegant abaya, embroidered kaftan, jalabiya, or thobe / bisht as fits the model — with tasteful modest or formal regional styling. Do NOT default to generic Western cocktail dress or plain modern casual. Everyday mood may use contemporary Gulf fashion still regionally appropriate. Jewelry remains ONLY what is in the upload.",
  western: "Casting: Western model; contemporary global campaign aesthetic; evening gown or tailored formal for luxury moods.",
  hands_only: "Casting: hands, wrists, ears, or neck only — no identifiable face.",
  editorial_faceless: "Casting: editorial framing without clear facial identity; wardrobe still matches regional casting if specified via mood.",
};

const shotCopy: Record<StudioStyle["shot"], string> = {
  editorial: "High-end editorial portrait with magazine lighting; jewelry identity locked to the reference.",
  lifestyle: "Natural lifestyle portrait with soft daylight; jewelry identity locked to the reference.",
  hands_macro: "Macro beauty shot; jewelry is the hero and must match the reference exactly.",
  catalog: "Clean catalog e-commerce framing, neutral pose, maximum product clarity.",
  side_profile: "Side or three-quarter profile highlighting placement; jewelry must match the reference.",
  full_body: "Full-body fashion framing with jewelry clearly visible and true to the reference.",
  close_up: "Tight beauty close-up on jewelry placement area; prioritize exact jewelry detail.",
  movement:
    "Subtle dynamic energy in pose, hair, or fabric only. Jewelry must remain sharp, undistorted, and identical to the reference — no motion blur on metal or stones.",
};

const framingCopy: Record<Framing, string> = {
  catalog:
    "Clean catalog e-commerce product photo: jewelry centered, sharp, evenly lit. Show the complete piece; do not use a tight commercial crop that cuts off the lower half or side pieces.",
  hero: "Luxury hero still: jewelry as the campaign centerpiece; keep metal and stones true to the reference (no invented glow patterns).",
  macro:
    "Macro product detail: close crop on craftsmanship, stones, and metalwork; jewelry fills the frame and matches the reference exactly.",
  lifestyle_still:
    "Lifestyle still life: jewelry arranged on a styled surface with supporting props that never hide or alter the piece.",
};

const sceneCopy: Record<StudioStyle["scene"], string> = {
  studio: "Clean studio background, softbox lighting, neutral backdrop.",
  boutique: "Upscale jewelry boutique interior with warm reflections.",
  golden_hour: "Outdoor golden hour with warm rim light.",
  wedding: "Elegant wedding setting; soft ceremonial ambiance.",
  festive_indoor: "Festive indoor setting with rich decor and warm light.",
  outdoor_garden: "Outdoor garden with natural greenery and soft bokeh.",
  dark_luxe: "Dark luxe mood with dramatic contrast and spotlight on jewelry.",
  marble_interior: "Marble interior with premium architectural backdrop.",
  beach: "Beach setting: soft sand, sea breeze light, coastal bokeh — jewelry stays sharp and true to reference.",
  day_outdoor: "Bright daytime outdoor setting with clean natural daylight.",
  night_city: "Night city ambiance with soft bokeh lights; jewelry remains the sharp hero.",
};

const vibeCopy: Record<StudioStyle["vibe"], string> = {
  minimal: "Minimal styling; understated wardrobe; focus on metal and stones.",
  luxury: "Luxury campaign: silk, velvet, rich tones, premium finish — wardrobe and set only, not jewelry redesign.",
  festive: "Celebratory festive context; jewelry highlighted tastefully without altering the piece.",
  bridal: "Bridal styling; traditional-meets-modern elegance — wardrobe and set only.",
  everyday: "Everyday wearable styling; approachable and relatable.",
  vintage: "Vintage-inspired wardrobe and set tones — do not restyle the jewelry itself into a different vintage design.",
  minimalist_luxe: "Minimalist luxe wardrobe and set: clean lines with premium finish — jewelry stays exactly as uploaded.",
};

const backgroundVibeCopy: Record<StudioStyle["vibe"], string> = {
  minimal: "Minimal product styling; uncluttered surface; focus on metal and stones.",
  luxury: "Luxury display: silk, velvet, or rich tones with a premium finish — backdrop only.",
  festive: "Celebratory festive context; jewelry highlighted tastefully without altering the piece.",
  bridal: "Bridal still life; traditional-meets-modern elegance — surface and props only.",
  everyday: "Everyday wearable product styling; approachable and relatable.",
  vintage: "Vintage-inspired still-life surface and props — do not restyle the jewelry design.",
  minimalist_luxe: "Minimalist luxe surface: clean lines with premium finish — jewelry stays exactly as uploaded.",
};

const formatCopy: Record<StudioStyle["format"], string> = {
  square:
    "Output frame: square 1:1. Fit the full jewelry in frame with even margins. Do NOT crop, stretch, or cut off any part of the jewelry — zoom out or add margin instead of clipping or warping the product.",
  whatsapp:
    "Output frame: square 1:1 (target 1080×1080). Center the full jewelry piece without stretching it. Do NOT crop or cut the jewelry — the entire product from the upload must stay fully visible. Do not add Instagram/WhatsApp UI chrome. Brand text/logo only if brand overlay instructions request them.",
  whatsapp_status:
    "Output frame: vertical 9:16 (target 1080×1920). Keep the entire jewelry piece fully visible in the safe center without stretching; leave empty margin top and bottom. Never crop or clip the jewelry edges. Do not add Instagram/WhatsApp UI chrome. Brand text/logo only if brand overlay instructions request them.",
  catalog:
    "Output frame: vertical catalog ~4:5. Product-first; entire jewelry fully visible — no cropping or stretching the piece.",
  instagram_post:
    "Output frame: vertical 4:5 (target 1080×1350). Jewelry is the hero and must remain fully visible with safe margins — never stretch to fill. Do NOT crop or cut any part of the jewelry — adjust camera distance instead. Do not add Instagram/WhatsApp UI chrome. Brand text/logo only if brand overlay instructions request them.",
  instagram_story:
    "Output frame: vertical 9:16 (target 1080×1920). Place jewelry in the safe center without stretching; leave margin top and bottom. The complete jewelry piece must stay fully visible — never crop or clip it. Do not add Instagram/WhatsApp UI chrome. Brand text/logo only if brand overlay instructions request them.",
  landscape:
    "Output frame: wide landscape 16:9 (target ~1211×681). Jewelry fully visible without stretching; do not crop sides of the product. Brand text/logo only if brand overlay instructions request them.",
  facebook_post:
    "Output frame: wide landscape about 1.9:1 (target 1200×630) for a Facebook post. Keep the entire jewelry piece fully visible with side margin. Do not add social UI chrome.",
  pinterest:
    "Output frame: tall pin about 2:3 (target 1000×1500). Jewelry stays fully visible in the safe center with margin above and below. Do not add social UI chrome.",
  x_landscape:
    "Output frame: wide landscape 16:9 (target 1200×675) for an X feed card. Jewelry fully visible without stretching. Do not add social UI chrome.",
  line:
    "Output frame: square 1:1 (target 1040×1040). Center the full jewelry piece with even margins. Do not add social UI chrome.",
};

const polishedSkinRule =
  "SKIN FINISH: Use polished, editorial beauty skin — even, refined, campaign-retouched look that flatters metal and gemstone highlights. Avoid raw, blotchy, overly textured, or documentary skin that steals attention from the jewelry. Keep anatomy natural and believable.";

const noCropRule =
  "FRAMING RULE: The selected output format sets the canvas aspect ratio only. Never cut, crop, clip, stretch, squash, or hide any part of the uploaded jewelry. Show the complete piece with correct proportions exactly as in the reference; use empty space / background / camera distance to fill the format — never reshape the product.";

const modelShotRules = [
  "WORN JEWELRY — THIS OVERRIDES THE PRODUCT PHOTO LAYOUT:",
  "The upload is a flat catalog photo. Long ends are often stood up for display. Do not copy that pose, that outline, or that tall shape.",
  "Wear the design once. A necklace closes at the neck and lies on the chest. Side chains and long panels hang down and stay inside the width of the body.",
  "The highest gold is at the neck. No gold above the head. No tall bars beside the face.",
  "Do not paste, overlay, or enlarge the catalog photo in front of the model. Do not show a second copy of the necklace.",
  "REAL-LIFE SCALE (critical — reject oversized jewelry):",
  "Size from a real adult body, not from how large the jewelry appears in the catalog photo or any style reference.",
  "FACE ANCHOR: the model's face is the size ruler. Each necklace medallion / flower must be clearly smaller than the face. The full necklace width must stay near the collarbones — roughly the width of the neck base, never shoulder-to-shoulder.",
  "The necklace may hang down the chest but must look like real gold chains on a person, not a giant prop covering most of the torso.",
  "Earrings must fit on the ear — drop length shorter than the jaw, never larger than the ear or half the face.",
  "A long haar / har keeps thin chains and small motifs; do not enlarge every link to fill the upper body.",
  "If the catalog photo fills the frame, shrink the worn piece hard — photo framing is not body scale.",
  "Prefer natural worn scale; zoom the camera out if needed. Never enlarge jewelry to fill empty chest space.",
  "Keep the same motifs, metal color, stones, and strand design. Do not invent extra jewelry.",
].join(" ");

const modelFinalCheck =
  "Final check: one fully clothed model, jewelry worn once at natural body scale using the face as the size ruler. REJECT giant / chest-filling / shoulder-wide necklaces, oversized earrings, catalog cutout paste-ups, nude or topless bodies, a second copy, or gold above the head.";

const fullViewRules = [
  "FULL VIEW:",
  "If the user asks for a full view, the whole model, or head to toe — including Hindi or Hinglish such as full view, poora model, or sir se pair — the photo includes the top of the head, both feet, and a little floor.",
  "Do not crop at the chest, waist, hips, or knees. On a square canvas, make the model smaller so the whole body still fits.",
  "A burkha, niqab, or abaya is a full-length garment to the feet, with the face covered the way that garment is worn. The jewelry stays visible on the chest at natural size.",
].join(" ");

const finalCheck =
  "Final check: jewelry must match the uploaded product image exactly — same piece, same stones, same metal, same proportions (no stretch/warp). Not a similar piece. No extra jewelry added. Exactly one product arrangement in the frame — no duplicated sets or collage panels.";

function lookLineForStyle(style: StudioStyle): string | null {
  const look = parseLookPreset(style.lookPreset ?? "auto");
  return resolvedLookImageLine({
    look,
    scene: style.scene,
    vibe: style.vibe,
    shot: style.shot,
    subject: style.subject,
    placement: style.placement,
  });
}

export function buildJewelryPrompt(style: StudioStyle): string {
  const lookLine = lookLineForStyle(style);
  const couple =
    parseLookPreset(style.lookPreset ?? "auto") === "couple_wedding" ||
    style.subject === "couple";

  const placementLock = placementLockRules(style.placement);

  if (style.customPrompt) {
    return [
      jewelryFidelityRules,
      modelShotRules,
      placementLock,
      PROMPT_MODEL_SAFETY_LOCK,
      "",
      "Jewelry placement (must obey even with custom direction):",
      placementCopy[style.placement],
      "",
      "Task: one photorealistic photograph of an adult model wearing that jewelry in the scene the user describes.",
      polishedSkinRule,
      "Anatomy correct. Adult model only. Fully clothed fashion / traditional attire only.",
      "",
      "The user direction decides casting, clothing, pose, framing, and background, including Hindi or mixed Hindi and English.",
      "If they name a garment, the model wears that garment — for example a burkha, abaya, saree, or lehenga. Do not replace it with a bridal, western, or campaign outfit.",
      "Do not switch this into a product-only shot and do not omit the model when the user asked for one.",
      "If the user direction conflicts with jewelry identity, placement category, safety, or real-life worn scale — jewelry identity, placement, safety, and natural scale win. Jewelry is never redesigned.",
      "",
      "User creative direction (wardrobe/scene/pose/camera only). IGNORE any jewelry design description in this brief — the uploaded photo is the only jewelry source. Never redesign the jewelry:",
      style.customPrompt,
      "",
      fullViewRules,
      "Output format (canvas shape only):",
      formatCopy[style.format],
      "",
      modelShotRules,
      placementLock,
      PROMPT_MODEL_SAFETY_LOCK,
      modelFinalCheck,
    ]
      .filter(Boolean)
      .join(" ");
  }

  return [
    jewelryFidelityRules,
    modelShotRules,
    placementLock,
    PROMPT_MODEL_SAFETY_LOCK,
    "",
    couple
      ? "Task: one photorealistic photograph of a bride and a groom together. Both people are in the frame. Not a solo portrait."
      : "Task: one photorealistic photograph of a fully clothed adult model wearing this jewelry.",
    polishedSkinRule,
    "Anatomy correct. Adult model only. Fully clothed opaque fashion / traditional attire only — never nude or topless.",
    "",
    "Jewelry placement:",
    placementCopy[style.placement],
    "",
    "Model / casting:",
    couple
      ? "Casting: exactly two adults, a bride and a groom, both visible. Coordinated wedding clothes. Wear the uploaded jewelry once on the person it fits. Do not add jewelry that is not in the upload."
      : subjectCopy[style.subject],
    lookLine,
    "",
    "Shot & camera:",
    shotCopy[style.shot],
    "Output format (canvas shape only):",
    formatCopy[style.format],
    "Scene:",
    sceneCopy[style.scene],
    "Mood:",
    vibeCopy[style.vibe],
    "",
    modelShotRules,
    placementLock,
    PROMPT_MODEL_SAFETY_LOCK,
    couple
      ? "Final check: exactly two adults, bride and groom, both in the frame. Reject a photo of only one lady or only one man. Jewelry worn once on the correct body part for the selected placement, same motifs and metal as the upload. No second invented jewelry set."
      : `${modelFinalCheck} Placement must match the selected category (bangles stay on wrists, never become a necklace).`,
  ]
    .filter(Boolean)
    .join(" ");
}

function jewelryShadowLine(
  shadow: StudioStyle["jewelryShadow"],
): string | null {
  switch (shadow) {
    case "off":
      return "Shadow: no cast shadow under or beside the jewelry — flat, even lighting for a clean e-commerce cutout look.";
    case "hard":
    case "floating":
    case "soft":
    default:
      return "Shadow: do not paint a cast shadow, floor shadow, contact shadow, or reflection. Keep the backdrop clean and even behind the jewelry.";
  }
}

const solidBackdropLock = (hex: string) =>
  [
    `SOLID BACKDROP LOCK: fill every non-jewelry background pixel with exact hex ${hex}.`,
    "Flat, even color only — no silk folds, velvet texture, fabric drape, marble veins, wood grain, gradient wash, table edge, or prop surface.",
    "Soft studio lighting on the jewelry only. Do not invent a styled set.",
  ].join(" ");

export function buildBackgroundPrompt(style: StudioStyle): string {
  const shadowLine = jewelryShadowLine(style.jewelryShadow);
  const solidHex = style.backdropColor;

  if (style.customPrompt) {
    return [
      jewelryFidelityRules,
      PROMPT_MODEL_SAFETY_LOCK,
      "Only change the backdrop, surface, lighting, and camera — never the jewelry identity.",
      "",
      "Task: create one photorealistic product photograph of this exact jewelry piece on a styled background.",
      "No model, no person, no hands, no body, no mannequin, no neck form.",
      "The jewelry must remain the hero subject, sharp and true to the reference.",
      "",
      "User creative direction for backdrop/lighting/camera only. IGNORE jewelry redesign words — copy the uploaded jewelry exactly:",
      style.customPrompt,
      solidHex ? solidBackdropLock(solidHex) : null,
      shadowLine,
      "",
      noCropRule,
      "Output format:",
      formatCopy[style.format],
      "",
      finalCheck,
    ]
      .filter(Boolean)
      .join(" ");
  }

  if (solidHex) {
    return [
      jewelryFidelityRules,
      "Only change the backdrop, surface, lighting, and camera — never the jewelry identity.",
      "",
      "Task: create one photorealistic product photograph of this exact jewelry piece on a clean solid backdrop.",
      "No model, no person, no hands, no body, no mannequin, no neck form.",
      "The jewelry must remain the hero subject, sharp and true to the reference.",
      "",
      "Framing:",
      framingCopy[style.framing],
      noCropRule,
      "Output format:",
      formatCopy[style.format],
      solidBackdropLock(solidHex),
      shadowLine,
      "Ignore scene and mood chips that ask for silk, velvet, boutique, marble, or lifestyle sets — the solid hex wins.",
      "",
      finalCheck,
    ].join(" ");
  }

  return [
    jewelryFidelityRules,
    "Only change the backdrop, surface, lighting, and camera — never the jewelry identity.",
    "",
    "Task: create one photorealistic product photograph of this exact jewelry piece on a styled background.",
    "No model, no person, no hands, no body, no mannequin, no neck form.",
    "The jewelry must remain the hero subject, sharp and true to the reference.",
    "",
    "Framing:",
    framingCopy[style.framing],
    noCropRule,
    "Output format:",
    formatCopy[style.format],
    "Scene / setting:",
    sceneCopy[style.scene],
    "Backdrop: use the scene / setting mood below — do not force a flat solid white unless the scene is studio white.",
    shadowLine,
    "Mood:",
    backgroundVibeCopy[style.vibe],
    "Keep the backdrop consistent: same surface family for every shot in a set (do not switch between plain seamless paper and draped fabric).",
    "",
    finalCheck,
  ].join(" ");
}

/** Used when a prior batch image locks the empty background for the rest of the set. */
export function buildLockedBackgroundPrompt(style: StudioStyle): string {
  const shadowLine = jewelryShadowLine(style.jewelryShadow);
  return [
    jewelryFidelityRules,
    "Only change the jewelry product — never invent a new backdrop.",
    "",
    "Task: place this exact jewelry into the BACKGROUND LOCK photo's empty background.",
    "No model, no person, no hands, no body, no mannequin, no neck form.",
    "Copy the lock image's empty background closely: same color, texture, folds, surface, and lighting.",
    "If the lock background is flat seamless paper, keep it flat. If it is draped fabric, keep the same fabric.",
    "Do not switch to a different set. Do not invent silk when the lock is plain, or plain when the lock is fabric.",
    "Ignore scene, mood, and solid-color text if they conflict with the lock image — the lock image wins for background only.",
    "",
    "Framing:",
    framingCopy[style.framing],
    noCropRule,
    "Output format:",
    formatCopy[style.format],
    shadowLine,
    "",
    finalCheck,
  ].join(" ");
}

export function subjectPromptLine(subject: StudioStyle["subject"]): string {
  return subjectCopy[subject] ?? subjectCopy.auto;
}

export function withBrandPrompt(
  basePrompt: string,
  brand: BrandOptions | null | undefined,
): string {
  if (!brand) return basePrompt;
  const lines = buildBrandPromptLines(brand);
  if (!lines) return basePrompt;
  return `${basePrompt}\n\n${lines}`;
}

export function withSelfieTryOnPrompt(basePrompt: string): string {
  return [
    basePrompt,
    "",
    "SELFIE / OWN-MODEL TRY-ON:",
    "A labeled selfie/reference image shows the real person who must wear the jewelry.",
    "Preserve that person's facial identity, skin tone, hair, and body proportions closely.",
    "Ignore casting / model-type chips — the selfie person is the model.",
    "Place the EXACT jewelry from the jewelry product image on this person at the requested placement.",
    "Do not invent a different face or a different jewelry piece.",
    polishedSkinRule,
  ].join(" ");
}

export function buildThemeSwapPrompt(style: StudioStyle): string {
  return [
    jewelryFidelityRules,
    PROMPT_MODEL_SAFETY_LOCK,
    "",
    "TASK: Keep the saved look. Replace the jewelry.",
    "PHOTO ORDER (must obey):",
    "1) The FIRST photo is the NEW jewelry product — the only jewelry allowed. Copy that exact design.",
    "2) A later STYLE REFERENCE photo shows the saved look. Copy only the person, face, hair, pose, wardrobe, lighting, background, and framing from it.",
    "CLOTHING LOCK: Keep the style reference wardrobe (or equally covering opaque clothes). Never replace clothing with bare skin, topless, or jewelry-only body. Breasts and torso must stay covered by fabric.",
    "The style reference may have old jewelry covered/masked — that is intentional. Do not recreate huge jewelry to fill that area.",
    "Jewelry in the style reference is the OLD piece. Remove it completely. Do not keep its design, metal color, stone count, stone color, shape, or SIZE.",
    "SCALE LOCK WITH SAVED LOOK (critical): Use the model's FACE as the size ruler. New necklace medallions must be smaller than the face; necklace width ≈ collarbones only; earrings smaller than the ear. Never chest-filling or shoulder-wide. Zoom the camera out if needed.",
    "Wear the new design naturally:",
    placementCopy[style.placement],
    "If the new photo shows only a necklace, remove earrings from the saved look. If it shows only earrings, remove the necklace. If it shows a set, wear that set once and nothing else.",
    "Do not invent a matching set from the old look. Do not blend the old jewelry with the new piece.",
    "When the two photos disagree: the FIRST product photo wins for every metal, stone, shape, and scale. The style reference wins only for the person, clothes, and scene — and clothing must remain opaque and complete.",
    modelShotRules,
    polishedSkinRule,
    "Output format (canvas shape only):",
    formatCopy[style.format],
    "",
    jewelryFidelityRules,
    PROMPT_MODEL_SAFETY_LOCK,
    modelFinalCheck,
    finalCheck,
  ].join(" ");
}

export function withThemeReferencePrompt(basePrompt: string): string {
  return [
    basePrompt,
    "",
    "STYLE REFERENCE IMAGE (labeled):",
    "Match that look's composition, lighting, and mood closely.",
    "Ignore the jewelry in the style reference — including its size. The first product photo is the only jewelry allowed, at natural real-life scale.",
  ].join(" ");
}

export type { StudioStyle } from "@/lib/style-options";
