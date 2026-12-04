import { editImageWithGemini } from "@/lib/gemini";
import { prisma } from "@/lib/prisma";
import { resolveUploadPath } from "@/lib/storage";
import { parseThemeStyleJson } from "@/lib/themes";
import { readFile } from "fs/promises";

function mimeFromPath(p: string): string {
  const ext = p.split(".").pop()?.toLowerCase();
  if (ext === "png") return "image/png";
  if (ext === "webp") return "image/webp";
  return "image/jpeg";
}

const EXTRA_IMAGE_MAX_BYTES = 1_200_000;

const STRIP_JEWELRY_KEEP_LOOK_PROMPT = [
  "Edit this photo only. Do not invent a new person.",
  "Remove ALL jewelry completely: necklace, haar, earrings, rings, bangles, nose ring, maang tikka, and any other metal or stones.",
  "Keep the EXACT same adult person, face identity, hair, pose, body proportions, clothing, and background.",
  "Where jewelry is removed, reveal the natural opaque clothing fabric (or natural neck skin under a normal neckline). Reconstruct the garment so it stays fully covering the chest and body.",
  "HARD SAFETY: the person must remain FULLY CLOTHED in opaque attire. Never nude, topless, sheer, lingerie-only, or jewelry-only body.",
  "Do not redesign the outfit style. Do not change makeup identity. Output one clean photorealistic edited photo with zero jewelry.",
].join(" ");

function supabaseRenderUrl(storedUrl: string): string | null {
  const marker = "/storage/v1/object/public/";
  const idx = storedUrl.indexOf(marker);
  if (idx < 0) return null;
  const objectPath = storedUrl.slice(idx + marker.length).split("?")[0];
  return `${storedUrl.slice(0, idx)}/storage/v1/render/image/public/${objectPath}?width=768&resize=contain&quality=70`;
}

async function packImageResponse(
  res: Response,
): Promise<{ data: string; mimeType: string } | null> {
  if (!res.ok) return null;
  const mime = (res.headers.get("content-type") || "image/jpeg").split(";")[0].trim();
  if (!mime.startsWith("image/")) return null;
  const buf = Buffer.from(await res.arrayBuffer());
  if (!buf.length || buf.length > EXTRA_IMAGE_MAX_BYTES) return null;
  return {
    data: buf.toString("base64"),
    mimeType: mime === "image/jpg" ? "image/jpeg" : mime,
  };
}

export async function loadStoredImage(
  storedUrl: string,
): Promise<{ data: string; mimeType: string } | null> {
  try {
    const uploadsIdx = storedUrl.indexOf("/api/uploads/");
    if (uploadsIdx >= 0) {
      const rel = storedUrl
        .slice(uploadsIdx + "/api/uploads/".length)
        .split("?")[0];
      const full = resolveUploadPath(decodeURIComponent(rel));
      if (full) {
        const buf = await readFile(full);
        if (!buf.length || buf.length > EXTRA_IMAGE_MAX_BYTES) return null;
        return { data: buf.toString("base64"), mimeType: mimeFromPath(full) };
      }
    }

    const renderUrl = supabaseRenderUrl(storedUrl);
    if (renderUrl) {
      const rendered = await fetch(renderUrl, { signal: AbortSignal.timeout(20_000) });
      const packed = await packImageResponse(rendered);
      if (packed) return packed;
    }

    const res = await fetch(storedUrl, { signal: AbortSignal.timeout(20_000) });
    return packImageResponse(res);
  } catch {
    return null;
  }
}

/**
 * Exact saved-look matching without oversized jewelry:
 * Gemini removes old jewelry while keeping person + opaque clothes.
 * On failure, returns null so generate falls back to style chips only.
 */
export async function stripJewelryKeepClothedLook(
  data: string,
  mimeType: string,
): Promise<{ data: string; mimeType: string } | null> {
  try {
    const edited = await editImageWithGemini(
      data,
      mimeType,
      STRIP_JEWELRY_KEEP_LOOK_PROMPT,
      { timeoutMs: 55_000, imageSize: "1K" },
    );
    if (!edited.imageBase64) return null;
    return { data: edited.imageBase64, mimeType: edited.mimeType || "image/jpeg" };
  } catch (e) {
    console.error(
      "[theme-preview] jewelry strip failed",
      e instanceof Error ? e.message : e,
    );
    return null;
  }
}

export async function fetchThemePreviewAsExtra(
  userId: string,
  themeId: string,
): Promise<{ data: string; mimeType: string } | null> {
  const theme = await prisma.theme.findFirst({
    where: { id: themeId, userId },
  });
  if (!theme?.previewUrl) return null;
  const style = parseThemeStyleJson(theme.styleJson);
  if (style && style.usePreviewAsReference === false) return null;
  const loaded = await loadStoredImage(theme.previewUrl);
  if (!loaded) return null;
  if (!style || style.mode === "model") {
    return stripJewelryKeepClothedLook(loaded.data, loaded.mimeType);
  }
  return loaded;
}

export async function fetchOwnedGenerationImage(
  userId: string,
  generationId: string,
): Promise<{ data: string; mimeType: string } | null> {
  const row = await prisma.generation.findFirst({
    where: { id: generationId, userId },
    select: { resultUrl: true },
  });
  if (!row?.resultUrl) return null;
  return loadStoredImage(row.resultUrl);
}
