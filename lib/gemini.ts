import { getGeminiApiKey, getGeminiImageModel } from "@/lib/env";
import type { OutputFormat } from "@/lib/style-options";
import { OUTPUT_FORMAT_GEMINI_ASPECT } from "@/lib/style-options";

type GeminiPart = {
  text?: string;
  inlineData?: { mimeType?: string; data?: string };
  inline_data?: { mime_type?: string; data?: string };
};

export type GeminiExtraImage = {
  data: string;
  mimeType: string;
  label?: string;
};

const WORN_PRODUCT_LABEL =
  "IMAGE — FLAT CATALOG PHOTO of the jewelry design only (shown small on a padded background on purpose). Long ends may point upward for display. Do not paste this photo, its outline, or an enlarged copy onto the person. Wear this exact design once on a FULLY CLOTHED adult at NATURAL body scale: necklace about collarbone width (not shoulder-wide), each medallion clearly smaller than the face, earrings smaller than the ear, long parts hanging down inside the body width. The padding means the piece is NOT life-size in this photo — keep it small on the body. Never nude, topless, or jewelry-only body. No gold above the head.";

const PRODUCT_LABEL =
  "IMAGE — NEW JEWELRY PRODUCT (use ONLY this jewelry design; do not redesign or invent pieces):";

/** Edit an existing photo (no product jewelry upload). Used to strip jewelry from saved-look refs. */
export async function editImageWithGemini(
  imageBase64: string,
  mimeType: string,
  prompt: string,
  options?: { timeoutMs?: number; imageSize?: "1K" | "2K"; aspectRatio?: string },
): Promise<{ imageBase64: string; mimeType: string }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = getGeminiImageModel();
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const parts: Array<Record<string, unknown>> = [
    { text: "IMAGE — edit this photo only:" },
    {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    },
    { text: prompt },
  ];

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options?.timeoutMs ?? 60_000,
  );

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: {
            aspectRatio: options?.aspectRatio || "1:1",
            imageSize: options?.imageSize ?? "1K",
          },
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_LOW_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
        ],
      }),
    });

    const rawText = await res.text();
    let json: {
      error?: { message?: string; status?: string };
      candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
    };
    try {
      json = JSON.parse(rawText) as typeof json;
    } catch {
      throw new Error(
        res.ok
          ? "Gemini returned an invalid response."
          : `Gemini request failed (${res.status}).`,
      );
    }
    if (!res.ok) {
      throw new Error(
        json.error?.message ||
          `Gemini request failed (${res.status}${json.error?.status ? `: ${json.error.status}` : ""}).`,
      );
    }
    const outParts = json.candidates?.[0]?.content?.parts ?? [];
    for (const part of outParts) {
      const data = part.inlineData?.data ?? part.inline_data?.data;
      if (!data) continue;
      return {
        imageBase64: data,
        mimeType:
          part.inlineData?.mimeType ??
          part.inline_data?.mime_type ??
          "image/png",
      };
    }
    throw new Error("Gemini returned no image data.");
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("Gemini request timed out.");
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateJewelryWithGemini(
  imageBase64: string,
  mimeType: string,
  prompt: string,
  format: OutputFormat = "square",
  extraImages?: GeminiExtraImage[],
  wornOnModel?: boolean,
  aspectRatio?: string,
  options?: { imageSize?: "1K" | "2K"; timeoutMs?: number },
): Promise<{ imageBase64: string; mimeType: string }> {
  const apiKey = getGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = getGeminiImageModel();
  const resolvedAspect = aspectRatio || OUTPUT_FORMAT_GEMINI_ASPECT[format] || "1:1";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const productParts: Array<Record<string, unknown>> = [
    {
      text: wornOnModel ? WORN_PRODUCT_LABEL : PRODUCT_LABEL,
    },
    {
      inlineData: {
        mimeType: mimeType || "image/jpeg",
        data: imageBase64,
      },
    },
  ];
  const extras = (extraImages ?? []).filter((extra) => extra.data);
  // Jewelry reference FIRST so the model locks identity before reading creative text.
  const parts: Array<Record<string, unknown>> = [...productParts];
  if (extras.length) {
    for (const extra of extras) {
      if (extra.label) parts.push({ text: extra.label });
      parts.push({
        inlineData: {
          mimeType: extra.mimeType || "image/png",
          data: extra.data,
        },
      });
    }
    parts.push({
      text: wornOnModel
        ? "The first photo is the ONLY jewelry. Remove jewelry from any style/reference photo and wear that exact uploaded design once on a FULLY CLOTHED adult at natural real-life body scale — necklace ≈ collarbone width, never shoulder-wide or chest-filling. Keep opaque clothing covering breasts and torso. Never nude or topless. Same metal, stones, count, and shape. Do not match jewelry size from a style reference or from how large the catalog photo looks. Ignore jewelry design words in the brief below — copy the first photo."
        : "The first photo is the ONLY jewelry. Do not invent or redesign pieces. Ignore jewelry design words in the brief below — copy the first photo.",
    });
  } else if (wornOnModel) {
    parts.push({
      text: "Wear the jewelry from the photo above once on a FULLY CLOTHED adult model at natural body scale (collarbone-width necklace, not oversized). Opaque clothing required — never nude or topless. Do not paste the catalog layout. No second necklace. Ignore any jewelry redesign words in the brief — the photo is the only design source.",
    });
  } else {
    parts.push({
      text: "Use only the jewelry in the photo above. Ignore jewelry redesign or restyle words in the brief — copy the uploaded design exactly.",
    });
  }
  parts.push({ text: prompt });

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options?.timeoutMs ?? 150_000,
  );

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts,
          },
        ],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          imageConfig: {
            aspectRatio: resolvedAspect,
            imageSize: options?.imageSize ?? "1K",
          },
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_LOW_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE",
          },
        ],
      }),
    });

    const rawText = await res.text();
    let json: {
      error?: { message?: string; status?: string };
      candidates?: Array<{ content?: { parts?: GeminiPart[] } }>;
    };
    try {
      json = JSON.parse(rawText) as typeof json;
    } catch {
      throw new Error(
        res.ok
          ? "Gemini returned an invalid response."
          : `Gemini request failed (${res.status}).`,
      );
    }

    if (!res.ok) {
      throw new Error(
        json.error?.message ||
          `Gemini request failed (${res.status}${json.error?.status ? `: ${json.error.status}` : ""}).`,
      );
    }

    const outParts = json.candidates?.[0]?.content?.parts ?? [];
    for (const part of outParts) {
      const data = part.inlineData?.data ?? part.inline_data?.data;
      if (!data) continue;
      const outMime =
        part.inlineData?.mimeType ??
        part.inline_data?.mime_type ??
        "image/png";
      return { imageBase64: data, mimeType: outMime };
    }

    throw new Error("Gemini returned no image data.");
  } catch (e) {
    if (e instanceof Error && e.name === "AbortError") {
      throw new Error("Gemini request timed out.");
    }
    throw e;
  } finally {
    clearTimeout(timeout);
  }
}
