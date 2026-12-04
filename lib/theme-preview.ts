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
 * Keep face / hair / neckline from a saved look, but drop the chest so the old
 * necklace size cannot be copied into the next generation.
 */
export async function cropStyleReferenceUpper(
  data: string,
  mimeType: string,
): Promise<{ data: string; mimeType: string }> {
  try {
    const sharp = (await import("sharp")).default;
    const input = Buffer.from(data, "base64");
    const meta = await sharp(input).metadata();
    const width = meta.width ?? 0;
    const height = meta.height ?? 0;
    if (width < 32 || height < 32) return { data, mimeType };
    const cropHeight = Math.max(64, Math.round(height * 0.4));
    const out = await sharp(input)
      .extract({ left: 0, top: 0, width, height: Math.min(cropHeight, height) })
      .jpeg({ quality: 78 })
      .toBuffer();
    return { data: out.toString("base64"), mimeType: "image/jpeg" };
  } catch {
    return { data, mimeType };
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
  // Model looks: strip chest jewelry from the reference so scale is not copied.
  if (!style || style.mode === "model") {
    return cropStyleReferenceUpper(loaded.data, loaded.mimeType);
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
