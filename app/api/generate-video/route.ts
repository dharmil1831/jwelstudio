import { getAppSettings } from "@/lib/app-settings";
import { isVideoGenerationConfigured } from "@/lib/env";
import { generateJewelryWithGemini } from "@/lib/gemini";
import { generateJewelryVideoWithGemini } from "@/lib/gemini-video";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { storeGenerationVideo } from "@/lib/storage";
import { resolveVideoAccess } from "@/lib/video-access";
import {
  buildVideoModelStillPrompt,
  buildVideoPrompt,
  promptWantsWornModel,
  VIDEO_JEWELRY_LOCK,
  CREDIT_COST_PER_VIDEO,
  generationFormatForAspect,
  parseVideoAspect,
  parseVideoCast,
  parseVideoPreset,
  parseVideoPurpose,
  parseVideoSubject,
  veoPersonGeneration,
  VIDEO_ASPECT_RATIO,
  videoNegativePrompt,
} from "@/lib/video-presets";
import { deductCredits, refundCredits } from "@/lib/users";
import { toUserFacingError } from "@/lib/user-facing-error";
import { NextResponse } from "next/server";

export const maxDuration = 300;

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Please log in to generate video." },
      { status: 401 },
    );
  }

  const settings = await getAppSettings();
  const videoAccess = await resolveVideoAccess(user.id, user.plan);
  if (!settings.featureVideoEnabled || !videoAccess.allowed) {
    return NextResponse.json(
      {
        error: !settings.featureVideoEnabled
          ? "AI video is not available right now."
          : user.plan === "free"
            ? "Your free video try is used. Upgrade to Diamond for more videos."
            : "AI video is available on the Diamond plan. Upgrade on Pricing.",
      },
      { status: 403 },
    );
  }

  if (!isVideoGenerationConfigured()) {
    return NextResponse.json(
      {
        error:
          "Video generation is not configured. Set GEMINI_API_KEY (and optional GEMINI_VIDEO_MODEL).",
      },
      { status: 503 },
    );
  }

  if (user.credits < CREDIT_COST_PER_VIDEO) {
    return NextResponse.json(
      {
        error: `Video needs ${CREDIT_COST_PER_VIDEO} credits. Buy a pack or use image modes.`,
        credits: user.credits,
        cost: CREDIT_COST_PER_VIDEO,
      },
      { status: 402 },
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
  const preset = parseVideoPreset(json.preset);
  const aspect = parseVideoAspect(json.aspect);
  const purpose = parseVideoPurpose(json.purpose);
  const cast = parseVideoCast(json.cast);
  const subject = parseVideoSubject(json.subject);
  const customPrompt = typeof json.customPrompt === "string" ? json.customPrompt.trim().slice(0, 2000) : null;
  if (customPrompt) {
    const { assertPromptSafe } = await import("@/lib/prompt-safety");
    const safety = assertPromptSafe(customPrompt);
    if (!safety.ok) {
      return NextResponse.json({ error: safety.error }, { status: 400 });
    }
  }
  const lookPreset =
    typeof json.lookPreset === "string"
      ? json.lookPreset
      : typeof json.look === "string"
        ? json.look
        : "auto";

  if (typeof imageBase64 !== "string" || !imageBase64.length) {
    return NextResponse.json(
      { error: "Missing imageBase64 (base64-encoded jewelry image)" },
      { status: 400 },
    );
  }
  if (imageBase64.length > 6_000_000) {
    return NextResponse.json(
      { error: "Could not prepare this photo. Please try again." },
      { status: 413 },
    );
  }
  if (!preset) {
    return NextResponse.json(
      { error: "Choose a valid video motion preset." },
      { status: 400 },
    );
  }

  // If the prompt asks for a model, lock jewelry in a still first, then animate.
  // Direct image→video with a "put on model" brief often invents a new design.
  const effectiveCast: typeof cast =
    cast === "model" || promptWantsWornModel(customPrompt) ? "model" : "product";
  const wantsWornFrame = effectiveCast === "model";
  const prompt = buildVideoPrompt({
    purpose,
    preset,
    aspect,
    cast: effectiveCast,
    subject,
    lookPreset,
    customPrompt,
    lockedFrame: wantsWornFrame,
  });

  const deducted = await deductCredits(user.id, CREDIT_COST_PER_VIDEO);
  if (!deducted.ok) {
    return NextResponse.json(
      { error: "Could not deduct credits", credits: deducted.credits },
      { status: 402 },
    );
  }


  try {
    let videoImage = imageBase64;
    let videoMime = mimeType;
    if (wantsWornFrame) {
      // Still first locks worn jewelry identity; then video only moves camera/light.
      const still = await generateJewelryWithGemini(
        imageBase64,
        mimeType,
        buildVideoModelStillPrompt({
          purpose,
          aspect,
          subject,
          lookPreset,
          customPrompt,
        }),
        aspect === "horizontal" ? "landscape" : "instagram_story",
        undefined,
        true,
        VIDEO_ASPECT_RATIO[aspect],
        // 2K still holds jewelry detail better before Omni animates it.
        { imageSize: "2K", timeoutMs: 100_000 },
      );
      videoImage = still.imageBase64;
      videoMime = still.mimeType;
    }
    const out = await generateJewelryVideoWithGemini({
      imageBase64: videoImage,
      mimeType: videoMime,
      prompt,
      aspectRatio: VIDEO_ASPECT_RATIO[aspect],
      personGeneration: veoPersonGeneration(effectiveCast),
      negativePrompt: videoNegativePrompt(purpose, effectiveCast),
      cast: effectiveCast,
      openingText: wantsWornFrame
        ? `${VIDEO_JEWELRY_LOCK} This finished photo already has the exact jewelry on the model. Animate camera and light only. Do not rebuild, redesign, or replace the jewelry.`
        : `${VIDEO_JEWELRY_LOCK} Animate the uploaded jewelry photograph. Camera and light may move. The jewelry design must stay identical.`,
      deadlineMs: wantsWornFrame ? 190_000 : undefined,
    });
    const buffer = Buffer.from(out.videoBase64, "base64");
    const ext = out.mimeType.includes("webm") ? "webm" : "mp4";
    const resultUrl = await storeGenerationVideo(user.id, buffer, ext);

    const row = await prisma.generation.create({
      data: {
        userId: user.id,
        mode: "video",
        format: generationFormatForAspect(aspect),
        placement: effectiveCast,
        subject: effectiveCast === "model" ? subject : "auto",
        shot: preset,
        scene: purpose,
        vibe: aspect,
        sourceMime: mimeType,
        resultUrl,
        provider: "gemini",
        status: "succeeded",
      },
    });


    return NextResponse.json({
      resultUrl,
      generationId: row.id,
      mimeType: out.mimeType,
      credits: deducted.credits,
      cost: CREDIT_COST_PER_VIDEO,
      preset,
      purpose,
      aspect,
      cast: effectiveCast,
      subject: effectiveCast === "model" ? subject : undefined,
    });
  } catch (e) {
    const credits = await refundCredits(user.id, CREDIT_COST_PER_VIDEO);
    const raw = e instanceof Error ? e.message : String(e);
    console.error("[generate-video]", raw);
    try {
      await prisma.appSetting.upsert({
        where: { key: "debug_last_video_server_error" },
        create: {
          key: "debug_last_video_server_error",
          value: JSON.stringify({
            at: new Date().toISOString(),
            userId: user.id,
            email: user.email,
            raw: raw.slice(0, 800),
          }),
        },
        update: {
          value: JSON.stringify({
            at: new Date().toISOString(),
            userId: user.id,
            email: user.email,
            raw: raw.slice(0, 800),
          }),
        },
      });
    } catch {
      /* ignore debug write failures */
    }
    const error = toUserFacingError(
      e,
      "Could not generate right now. Please try again in a moment.",
    );
    return NextResponse.json({ error, credits }, { status: 502 });
  }
}
