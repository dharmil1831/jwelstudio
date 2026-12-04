import { isGenerationConfigured } from "@/lib/env";
import { canUseFeature } from "@/lib/entitlements";
import {
  brandHasContent,
  parseBrandOptions,
} from "@/lib/brand-options";
import { getAppSettings } from "@/lib/app-settings";
import { nearestGeminiAspect, parseCustomSize } from "@/lib/custom-size";
import { generateJewelryImage } from "@/lib/generate-image";
import {
  buildBackgroundPrompt,
  buildJewelryPrompt,
  buildLockedBackgroundPrompt,
  buildThemeSwapPrompt,
  withBrandPrompt,
  withSelfieTryOnPrompt,
  withThemeReferencePrompt,
} from "@/lib/prompts";
import { getSessionUser } from "@/lib/session";
import { parseStudioStyle } from "@/lib/style-options";
import { storeGenerationImage, extensionForMime } from "@/lib/storage";
import {
  fetchOwnedGenerationImage,
  fetchThemePreviewAsExtra,
} from "@/lib/theme-preview";
import type { GeminiExtraImage } from "@/lib/gemini";
import {
  CREDIT_COST_PER_GENERATION,
  deductCredits,
  refundCredits,
} from "@/lib/users";
import { fetchModelTemplateAsExtra } from "@/lib/model-templates";
import { toUserFacingError } from "@/lib/user-facing-error";
import { padCatalogForNaturalWornScale } from "@/lib/worn-product-scale";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function parseExtraImage(
  json: Record<string, unknown>,
  b64Key: string,
  mimeKey: string,
  maxLen = 6_000_000,
): { data: string; mimeType: string } | null {
  const data = json[b64Key];
  if (typeof data !== "string" || !data.length) return null;
  if (data.length > maxLen) return null;
  const mime =
    typeof json[mimeKey] === "string" && json[mimeKey]
      ? String(json[mimeKey])
      : "image/jpeg";
  if (!/^image\/(jpeg|jpg|png|webp)$/i.test(mime)) return null;
  return { data, mimeType: mime };
}

export const maxDuration = 180;

async function persistGeneration(data: {
  userId: string;
  mode: string;
  format: string;
  placement: string;
  subject: string;
  shot: string;
  scene: string;
  vibe: string;
  sourceMime: string;
  resultUrl: string;
  provider?: string;
}): Promise<string> {
  try {
    const row = await prisma.generation.create({
      data: { ...data, status: "succeeded" },
    });
    return row.id;
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (!/Unknown argument `(mode|format|provider|shareEnabled)`/.test(message)) {
      throw e;
    }

    const { mode, format, provider: _provider, ...rest } = data;
    const row = await prisma.generation.create({
      data: { ...rest, status: "succeeded" },
    });
    await prisma.$executeRaw`
      UPDATE "Generation"
      SET "mode" = ${mode}, "format" = ${format}
      WHERE id = ${row.id}
    `;
    return row.id;
  }
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to generate images." },
      { status: 401 },
    );
  }

  if (user.credits < CREDIT_COST_PER_GENERATION) {
    return NextResponse.json(
      {
        error: "No credits left. Buy a credit pack to continue.",
        credits: user.credits,
      },
      { status: 402 },
    );
  }

  if (!isGenerationConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server is missing image generation keys. Set OPENAI_API_KEY and/or GEMINI_API_KEY.",
      },
      { status: 503 },
    );
  }

  let json: Record<string, unknown>;
  try {
    json = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const imageBase64 = json.imageBase64;
  const mimeType =
    typeof json.mimeType === "string" ? json.mimeType : "image/jpeg";

  if (typeof imageBase64 !== "string" || !imageBase64.length) {
    return NextResponse.json(
      { error: "Missing imageBase64 (base64-encoded image)" },
      { status: 400 },
    );
  }

  if (imageBase64.length > 6_000_000) {
    return NextResponse.json(
      {
        error: "Could not prepare this photo. Please try again.",
      },
      { status: 413 },
    );
  }

  const style = parseStudioStyle(json);
  const customSize = parseCustomSize(json.customWidth, json.customHeight);
  const brand = parseBrandOptions(json);
  const settings = await getAppSettings();

  if (style.customPrompt && !canUseFeature(user.plan, "customPrompt")) {
    return NextResponse.json(
      {
        error:
          "Custom prompt is available on Gold, Platinum, and Diamond plans. Upgrade on Pricing.",
      },
      { status: 403 },
    );
  }

  if (style.customPrompt) {
    const { assertPromptSafe } = await import("@/lib/prompt-safety");
    const safety = assertPromptSafe(style.customPrompt);
    if (!safety.ok) {
      return NextResponse.json({ error: safety.error }, { status: 400 });
    }
  }

  if (
    brandHasContent(brand) &&
    (!canUseFeature(user.plan, "brandOverlay") || !settings.featureBrandEnabled)
  ) {
    return NextResponse.json(
      {
        error:
          "Brand / festival options are available on Gold, Platinum, and Diamond plans.",
      },
      { status: 403 },
    );
  }

  const selfie = parseExtraImage(json, "selfieBase64", "selfieMimeType");
  if (selfie) {
    if (
      style.mode !== "model" ||
      !canUseFeature(user.plan, "selfieTryOn") ||
      !settings.featureSelfieEnabled
    ) {
      return NextResponse.json(
        {
          error:
            "Selfie / own-model try-on is available on Platinum and Diamond (Model shot only).",
        },
        { status: 403 },
      );
    }
  }

  const themeId =
    typeof json.themeId === "string" ? json.themeId.trim().slice(0, 64) : "";

  const modelTemplateId =
    typeof json.modelTemplateId === "string"
      ? json.modelTemplateId.trim().slice(0, 64)
      : "";
  if (modelTemplateId && !canUseFeature(user.plan, "modelTemplates")) {
    return NextResponse.json(
      { error: "Model templates are available on paid plans. Upgrade on Pricing." },
      { status: 403 },
    );
  }

  const savedThemeRef =
    themeId && canUseFeature(user.plan, "themes")
      ? await fetchThemePreviewAsExtra(user.id, themeId)
      : null;
  const templateRef =
    !savedThemeRef && !selfie && modelTemplateId && style.mode === "model"
      ? await fetchModelTemplateAsExtra(modelTemplateId)
      : null;
  if (modelTemplateId && style.mode === "model" && !savedThemeRef && !selfie && !templateRef) {
    return NextResponse.json(
      { error: "This model template is no longer available. Pick another one." },
      { status: 400 },
    );
  }
  const themeRef = savedThemeRef ?? templateRef;

  const backgroundLockId =
    typeof json.backgroundLockGenerationId === "string"
      ? json.backgroundLockGenerationId.trim().slice(0, 64)
      : "";
  const backgroundLock =
    backgroundLockId && style.mode === "background"
      ? await fetchOwnedGenerationImage(user.id, backgroundLockId)
      : null;
  if (backgroundLockId && style.mode === "background" && !backgroundLock) {
    return NextResponse.json(
      {
        error:
          "Could not load the shared batch background. Generate the set again.",
      },
      { status: 400 },
    );
  }

  let prompt: string;
  if (themeRef && style.mode === "model") {
    prompt = buildThemeSwapPrompt(style);
    if (style.customPrompt) {
      prompt = [
        prompt,
        "",
        "Saved-look note for the person, clothes, pose, and scene only:",
        style.customPrompt,
        "If that note names a necklace, earrings, stones, metal, jewelry design, or jewelry size, ignore those words. The first product photo replaces all jewelry at natural worn scale.",
      ].join(" ");
    }
  } else if (backgroundLock && style.mode === "background") {
    prompt = buildLockedBackgroundPrompt(style);
  } else {
    prompt =
      style.mode === "background"
        ? buildBackgroundPrompt(style)
        : buildJewelryPrompt(style);
  }
  prompt = withBrandPrompt(prompt, brandHasContent(brand) ? brand : null);
  if (selfie) {
    prompt = withSelfieTryOnPrompt(prompt);
  }
  if (themeRef && style.mode !== "model") {
    prompt = withThemeReferencePrompt(prompt);
  }
  if (json.transparentBackdrop === true && style.mode === "background") {
    prompt = [
      prompt,
      "CUTOUT BACKGROUND: flat pure white #FFFFFF in every pixel that is not metal or stone. That includes the outer background and every hole, gap, and openwork inside the jewelry. Do not fill those openings with a different white, gray, or cream. No gradient, no floor line, no horizon, no shadow, no reflection. Keep a margin of white around the piece so it does not touch the frame.",
    ].join(" ");
  }

  const extraImages: GeminiExtraImage[] = [];
  if (backgroundLock) {
    extraImages.push({
      data: backgroundLock.data,
      mimeType: backgroundLock.mimeType,
      label:
        "IMAGE — BACKGROUND LOCK (master catalog photo). Copy ONLY the empty background, surface, and lighting. Ignore the jewelry in this photo — do not copy any fragment, clasp, or partial piece from it. Show the full new jewelry instead:",
    });
  }
  if (themeRef) {
    extraImages.push({
      data: themeRef.data,
      mimeType: themeRef.mimeType,
      label:
        "IMAGE — STYLE REFERENCE (jewelry already removed). Copy the same person, face, hair, pose, CLOTHING (opaque full coverage), lighting, and background. Keep clothes exactly — never nude or topless. Size NEW jewelry from the first product photo using the face as ruler (medallions smaller than face, necklace near collarbones) on this fully clothed body:",
    });
  }
  if (selfie) {
    extraImages.push({
      data: selfie.data,
      mimeType: selfie.mimeType,
      label:
        "IMAGE — SELFIE / OWN MODEL (this is the real person to portray; preserve their face identity):",
    });
  }
  const deducted = await deductCredits(user.id, CREDIT_COST_PER_GENERATION);
  if (!deducted.ok) {
    return NextResponse.json(
      { error: "Could not deduct credits", credits: deducted.credits },
      { status: 402 },
    );
  }

  try {
    let productBase64 = imageBase64;
    let productMime = mimeType;
    if (style.mode === "model") {
      const padded = await padCatalogForNaturalWornScale(imageBase64, mimeType);
      productBase64 = padded.data;
      productMime = padded.mimeType;
    }
    const out = await generateJewelryImage({
      imageBase64: productBase64,
      mimeType: productMime,
      prompt,
      format: style.format,
      aspectRatio: customSize
        ? nearestGeminiAspect(customSize.width, customSize.height)
        : undefined,
      extraImages: extraImages.length ? extraImages : undefined,
      wornOnModel: style.mode === "model",
    });
    const buffer = Buffer.from(out.imageBase64, "base64");
    const resultUrl = await storeGenerationImage(
      user.id,
      buffer,
      extensionForMime(out.mimeType),
    );

    const generationId = await persistGeneration({
      userId: user.id,
      mode: style.mode,
      format: style.format,
      placement: style.placement,
      subject: style.subject,
      shot: style.mode === "background" ? style.framing : style.shot,
      scene: style.scene,
      vibe: style.vibe,
      sourceMime: mimeType,
      resultUrl,
      provider: out.provider,
    });

    // If jewelry-strip of the saved-look preview fails, we still apply style chips.
    const themeChipsOnly =
      Boolean(themeId) && style.mode === "model" && !savedThemeRef;
    const themeUsed =
      (Boolean(themeRef) && !out.droppedReferences) || themeChipsOnly;
    const themeWarning = out.droppedReferences
      ? templateRef
        ? "Model template could not be applied this time. This photo used your selected options."
        : "Saved look could not be applied this time. This photo used your selected options."
      : themeId && !themeRef && style.mode !== "model"
        ? "Theme was selected but its preview image could not be loaded. Generate used style chips only."
        : themeChipsOnly
          ? "Exact look photo could not be prepared this time. Generate used your saved style options."
          : undefined;

    return NextResponse.json({
      resultUrl,
      generationId,
      mimeType: out.mimeType,
      credits: deducted.credits,
      provider: out.provider,
      attemptedProviders: out.attempted,
      themeUsed,
      themeWarning,
    });
  } catch (e) {
    const credits = await refundCredits(user.id, CREDIT_COST_PER_GENERATION);
    console.error("[generate]", e instanceof Error ? e.message : e);
    const error = toUserFacingError(
      e,
      "Could not generate right now. Please try again in a moment.",
    );
    return NextResponse.json({ error, credits }, { status: 502 });
  }
}
