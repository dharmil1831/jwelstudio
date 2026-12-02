import { canUseFeature, type PlanId } from "@/lib/entitlements";
import { prisma } from "@/lib/prisma";

/** Free accounts may run video once; Diamond keeps full access. */
export async function hasUsedVideoTrial(userId: string): Promise<boolean> {
  const count = await prisma.generation.count({
    where: {
      userId,
      mode: "video",
      status: "succeeded",
    },
  });
  return count > 0;
}

export async function resolveVideoAccess(
  userId: string,
  plan: PlanId,
): Promise<{ allowed: boolean; trialAvailable: boolean }> {
  if (canUseFeature(plan, "videoGeneration")) {
    return { allowed: true, trialAvailable: false };
  }

  if (plan !== "free") {
    return { allowed: false, trialAvailable: false };
  }

  const used = await hasUsedVideoTrial(userId);
  return {
    allowed: !used,
    trialAvailable: !used,
  };
}
