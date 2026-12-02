import { appBaseUrl } from "@/lib/app-url";
import crypto from "crypto";

const PRICE_ENV: Record<string, string> = {
  silver: "PADDLE_PRICE_SILVER",
  gold: "PADDLE_PRICE_GOLD",
  platinum: "PADDLE_PRICE_PLATINUM",
  diamond: "PADDLE_PRICE_DIAMOND",
};

export function paddleApiKey(): string | undefined {
  return process.env.PADDLE_API_KEY?.trim() || undefined;
}

export function paddleClientToken(): string | undefined {
  return process.env.PADDLE_CLIENT_TOKEN?.trim() || undefined;
}

export function paddleWebhookSecret(): string | undefined {
  return process.env.PADDLE_WEBHOOK_SECRET?.trim() || undefined;
}

export function isPaddleSandbox(): boolean {
  const key = paddleApiKey() ?? "";
  return key.includes("_sdbx_") || process.env.PADDLE_ENV?.trim() === "sandbox";
}

export function paddlePriceId(packId: string): string | undefined {
  const name = PRICE_ENV[packId];
  if (!name) return undefined;
  const value = process.env[name]?.trim();
  return value || undefined;
}

export function packIdForPaddlePrice(priceId: string): string | undefined {
  for (const packId of Object.keys(PRICE_ENV)) {
    if (paddlePriceId(packId) === priceId) return packId;
  }
  return undefined;
}

export function isPaddleConfigured(): boolean {
  if (!paddleApiKey() || !paddleClientToken()) return false;
  return Object.keys(PRICE_ENV).every((packId) => Boolean(paddlePriceId(packId)));
}

export function paddleApiBase(): string {
  return isPaddleSandbox()
    ? "https://sandbox-api.paddle.com"
    : "https://api.paddle.com";
}

function paddleCheckoutUrl(): string {
  const base = appBaseUrl();
  if (base.startsWith("https://")) return `${base}/pricing`;
  return "https://jwel-pixel.vercel.app/pricing";
}

export function paddlePaidStatus(status: string): boolean {
  return status === "paid" || status === "completed";
}

type PaddleTransaction = {
  id: string;
  status: string;
  customData: { userId?: string; packId?: string };
};

export async function createPaddleTransaction(params: {
  priceId: string;
  userId: string;
  packId: string;
}): Promise<{ id: string }> {
  const key = paddleApiKey();
  if (!key) throw new Error("Card checkout is not open yet.");

  const res = await fetch(`${paddleApiBase()}/transactions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: params.priceId, quantity: 1 }],
      custom_data: {
        userId: params.userId,
        packId: params.packId,
        app_user_id: params.userId,
      },
      checkout: { url: paddleCheckoutUrl() },
    }),
  });

  if (!res.ok) {
    console.error("Paddle transaction failed", res.status);
    throw new Error("Card checkout failed.");
  }

  const body = (await res.json()) as { data?: { id?: string } };
  const id = body.data?.id;
  if (!id) throw new Error("Card checkout failed.");
  return { id };
}

export async function getPaddleTransaction(
  id: string,
): Promise<PaddleTransaction | null> {
  const key = paddleApiKey();
  if (!key || !id.startsWith("txn_")) return null;
  const res = await fetch(
    `${paddleApiBase()}/transactions/${encodeURIComponent(id)}`,
    { headers: { Authorization: `Bearer ${key}` } },
  );
  if (!res.ok) return null;
  const body = (await res.json()) as {
    data?: {
      id?: string;
      status?: string;
      custom_data?: { userId?: string; packId?: string } | null;
    };
  };
  const data = body.data;
  if (!data?.id || !data.status) return null;
  return {
    id: data.id,
    status: data.status,
    customData: data.custom_data ?? {},
  };
}

export function verifyPaddleSignature(
  rawBody: string,
  header: string | null,
): boolean {
  const secret = paddleWebhookSecret();
  if (!secret || !header) return false;
  const parts = new Map<string, string>();
  for (const piece of header.split(";")) {
    const idx = piece.indexOf("=");
    if (idx > 0) parts.set(piece.slice(0, idx).trim(), piece.slice(idx + 1).trim());
  }
  const ts = parts.get("ts");
  const h1 = parts.get("h1");
  if (!ts || !h1) return false;
  const age = Math.abs(Date.now() / 1000 - Number(ts));
  if (!Number.isFinite(age) || age > 300) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${ts}:${rawBody}`)
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(h1);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
