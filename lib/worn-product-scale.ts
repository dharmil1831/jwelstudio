/**
 * Catalog jewelry photos often fill the frame. Image models then paste that
 * large shape onto the body. For worn shots, shrink the piece on a padded
 * canvas so natural body scale is the default read.
 */
export async function padCatalogForNaturalWornScale(
  imageBase64: string,
  mimeType: string,
): Promise<{ data: string; mimeType: string }> {
  try {
    const sharp = (await import("sharp")).default;
    const input = Buffer.from(imageBase64, "base64");
    const meta = await sharp(input).metadata();
    const srcW = meta.width ?? 0;
    const srcH = meta.height ?? 0;
    if (srcW < 32 || srcH < 32) {
      return { data: imageBase64, mimeType };
    }

    const canvas = Math.max(srcW, srcH, 1024);
    // Jewelry should read as a small object in-frame, not a full-bleed prop.
    const maxJewelrySide = Math.round(canvas * 0.4);
    const fitted = await sharp(input)
      .resize({
        width: maxJewelrySide,
        height: maxJewelrySide,
        fit: "inside",
        withoutEnlargement: true,
        background: { r: 250, g: 250, b: 250, alpha: 1 },
      })
      .toBuffer({ resolveWithObject: true });

    const left = Math.max(0, Math.round((canvas - fitted.info.width) / 2));
    const top = Math.max(0, Math.round((canvas - fitted.info.height) / 2));
    const out = await sharp({
      create: {
        width: canvas,
        height: canvas,
        channels: 3,
        background: { r: 250, g: 250, b: 250 },
      },
    })
      .composite([{ input: fitted.data, left, top }])
      .jpeg({ quality: 90 })
      .toBuffer();

    return { data: out.toString("base64"), mimeType: "image/jpeg" };
  } catch {
    return { data: imageBase64, mimeType };
  }
}
