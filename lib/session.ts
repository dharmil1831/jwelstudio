import {
  ADMIN_SESSION_COOKIE,
  createSessionToken,
  createSignupProgressToken,
  SESSION_COOKIE,
  SIGNUP_COOKIE,
  verifySignedPayload,
} from "@/lib/auth-utils";
import { normalizePlanId, type PlanId } from "@/lib/entitlements";
import { ensureFreeStarterCredits } from "@/lib/free-plan-grant";
import { isPrismaConnectivityError, prisma } from "@/lib/prisma";
import { createSupabaseServerClient, openSupabaseSession } from "@/lib/supabase-auth";
import { cookies } from "next/headers";

const ONE_MONTH = 60 * 60 * 24 * 30;
const THIRTY_MIN = 60 * 30;
const SEEN_REFRESH_MS = 2 * 60 * 1000;

function noteLastSeen(userId: string, lastSeenAt: Date | null | undefined) {
  if (lastSeenAt && Date.now() - lastSeenAt.getTime() < SEEN_REFRESH_MS) return;
  void prisma.user
    .update({ where: { id: userId }, data: { lastSeenAt: new Date() } })
    .catch((error) => {
      console.error("[session] lastSeenAt update failed", error);
    });
}

export type SessionUser = {
  id: string;
  email: string;
  phone: string | null;
  credits: number;
  plan: PlanId;
};

function toSessionUser(user: {
  id: string;
  email: string;
  phone: string | null;
  credits: number;
  plan: string;
}): SessionUser {
  return {
    id: user.id,
    email: user.email,
    phone: user.phone,
    credits: user.credits,
    plan: normalizePlanId(user.plan),
  };
}

async function withFreePlanGrant(user: {
  id: string;
  email: string;
  phone: string | null;
  credits: number;
  plan: string;
}): Promise<SessionUser> {
  const granted = await ensureFreeStarterCredits(user);
  return toSessionUser({ ...user, credits: granted.credits });
}

async function sessionFromSupabase(): Promise<SessionUser | null> {
  const jar = await cookies();
  if (!jar.getAll().some((cookie) => cookie.name.startsWith("sb-"))) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const user = await prisma.user.findUnique({ where: { authUserId: data.user.id } });
  if (!user) return null;
  noteLastSeen(user.id, user.lastSeenAt);
  return withFreePlanGrant(user);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const fromSupabase = await sessionFromSupabase();
    if (fromSupabase) return fromSupabase;
  } catch (error) {
    if (isPrismaConnectivityError(error)) return null;
  }

  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifySignedPayload<{ userId: string; email: string }>(
    token,
  );
  if (!payload?.userId) return null;

  try {
    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return null;
    noteLastSeen(user.id, user.lastSeenAt);
    return withFreePlanGrant(user);
  } catch (error) {
    if (isPrismaConnectivityError(error)) {
      console.error(
        "[session] database unreachable — treat as logged out until DB recovers",
      );
      return null;
    }
    throw error;
  }
}

export async function setSession(userId: string, email: string): Promise<void> {
  const linked = await prisma.user.findUnique({
    where: { id: userId },
    select: { authUserId: true, email: true },
  });
  await prisma.user
    .update({
      where: { id: userId },
      data: { lastLoginAt: new Date(), lastSeenAt: new Date() },
    })
    .catch((error) => {
      console.error("[session] last login stamp failed", error);
    });
  if (linked?.authUserId) {
    await openSupabaseSession(linked.email || email);
    return;
  }

  const jar = await cookies();
  jar.set(SESSION_COOKIE, createSessionToken(userId, email), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: ONE_MONTH,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function clearSession(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut().catch(() => {});
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(SIGNUP_COOKIE);
  jar.delete(ADMIN_SESSION_COOKIE);
}

export async function setSignupProgress(email: string): Promise<void> {
  const jar = await cookies();
  jar.set(SIGNUP_COOKIE, createSignupProgressToken(email), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: THIRTY_MIN,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function getSignupProgressEmail(): Promise<string | null> {
  const jar = await cookies();
  const token = jar.get(SIGNUP_COOKIE)?.value;
  if (!token) return null;
  const payload = verifySignedPayload<{ email: string; emailVerified: boolean }>(
    token,
  );
  if (!payload?.emailVerified) return null;
  return payload.email;
}

export async function requireSessionUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}
