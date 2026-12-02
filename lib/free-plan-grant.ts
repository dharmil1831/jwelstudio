import { normalizePlanId } from "@/lib/entitlements";
import { prisma } from "@/lib/prisma";
import { STARTING_CREDITS } from "@/lib/users";

/** One-time marker so existing free accounts get the updated starter allotment. */
function grantId(userId: string) {
  return `free-starter-${STARTING_CREDITS}:${userId}`;
}

/**
 * Bring free-plan users up to the current starter credits once.
 * Paid plans are unchanged. Safe to call on every session.
 */
export async function ensureFreeStarterCredits(user: {
  id: string;
  plan: string;
  credits: number;
}): Promise<{ credits: number }> {
  if (normalizePlanId(user.plan) !== "free") {
    return { credits: user.credits };
  }

  const id = grantId(user.id);
  const already = await prisma.processedPaymentEvent.findUnique({
    where: { id },
  });
  if (already) {
    return { credits: user.credits };
  }

  if (user.credits >= STARTING_CREDITS) {
    await prisma.processedPaymentEvent
      .create({ data: { id } })
      .catch(() => undefined);
    return { credits: user.credits };
  }

  try {
    const [updated] = await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { credits: STARTING_CREDITS },
      }),
      prisma.processedPaymentEvent.create({ data: { id } }),
    ]);
    return { credits: updated.credits };
  } catch {
    const fresh = await prisma.user.findUnique({
      where: { id: user.id },
      select: { credits: true },
    });
    return { credits: fresh?.credits ?? user.credits };
  }
}
