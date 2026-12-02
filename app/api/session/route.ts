import { hasAdminSession } from "@/lib/admin";
import {
  getImageProviderPreference,
  isGeminiConfigured,
  isGenerationConfigured,
  isOpenAIConfigured,
} from "@/lib/env";
import { featuresForPlan } from "@/lib/entitlements";
import { isPaddleConfigured } from "@/lib/paddle";
import { getSessionUser } from "@/lib/session";
import { STARTING_CREDITS } from "@/lib/users";
import { resolveVideoAccess } from "@/lib/video-access";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function sessionResponse(body: object) {
  return NextResponse.json(body, {
    headers: { "Cache-Control": "private, no-store, max-age=0" },
  });
}

export async function GET() {
  const user = await getSessionUser();
  const isAdmin = await hasAdminSession();
  const generationConfigured = isGenerationConfigured();
  const preference = getImageProviderPreference();

  const base = {
    generationConfigured,
    paddleConfigured: isPaddleConfigured(),
    startingCredits: STARTING_CREDITS,
    providers: {
      openai: isOpenAIConfigured(),
      gemini: isGeminiConfigured(),
      preference,
    },
  };

  if (!user) {
    return sessionResponse({
      authenticated: false,
      isAdmin,
      ...base,
    });
  }

  const features = featuresForPlan(user.plan);
  const videoAccess = await resolveVideoAccess(user.id, user.plan);
  features.videoGeneration = videoAccess.allowed;

  return sessionResponse({
    authenticated: true,
    user: {
      email: user.email,
      phone: user.phone,
      plan: user.plan,
    },
    credits: user.credits,
    plan: user.plan,
    features,
    videoTrialAvailable: videoAccess.trialAvailable,
    isAdmin,
    ...base,
    provider: preference,
  });
}
