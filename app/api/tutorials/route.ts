import { getAppSettings, youtubeEmbedUrl } from "@/lib/app-settings";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getAppSettings();
  const loginRaw = settings.loginTutorialVideoUrl.trim();
  const videoRaw =
    settings.videoFeatureTutorialUrl.trim() || loginRaw;

  return NextResponse.json(
    {
      loginTutorial: {
        rawUrl: loginRaw,
        embedUrl: youtubeEmbedUrl(loginRaw),
      },
      videoFeatureTutorial: {
        rawUrl: videoRaw,
        embedUrl: youtubeEmbedUrl(videoRaw),
      },
    },
    {
      headers: { "Cache-Control": "public, max-age=30" },
    },
  );
}
