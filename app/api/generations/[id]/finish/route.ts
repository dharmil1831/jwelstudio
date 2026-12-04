import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import { NextResponse } from "next/server";

type Ctx = { params: Promise<{ id: string }> };

export const maxDuration = 60;

export async function POST(_req: Request, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }

  const { id } = await ctx.params;
  const row = await prisma.generation.findFirst({
    where: { id, userId: user.id, mode: "video", status: "succeeded" },
    select: { resultUrl: true },
  });
  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Logo overlay is live in the player. Do NOT accept MediaRecorder rebakes —
  // those stretched ~6–12s Gemini clips into 40–60s slow-mo and replaced the file.
  return NextResponse.json({
    resultUrl: row.resultUrl,
    mimeType: "video/mp4",
    skipped: true,
  });
}
