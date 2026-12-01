"use client";

import { BuyCreditsButton } from "@/components/buy-credits-button";
import { DodoBuyButton } from "@/components/dodo-buy-button";
import { StoreBuyButton } from "@/components/store-buy-button";
import { useEffect, useState } from "react";

type CheckoutMode = "pending" | "store" | "web";

function nativeStoreReady(): boolean {
  const cap = (
    window as Window & {
      Capacitor?: {
        isNativePlatform?: () => boolean;
        isPluginAvailable?: (name: string) => boolean;
      };
    }
  ).Capacitor;
  return Boolean(cap?.isNativePlatform?.() && cap?.isPluginAvailable?.("Purchases"));
}

export function SubscribeButton({
  packId,
  dodoOn,
  allowTopup = true,
  tone = "default",
}: {
  packId: string;
  dodoOn: boolean;
  allowTopup?: boolean;
  tone?: "default" | "featured" | "top";
}) {
  const [mode, setMode] = useState<CheckoutMode>("pending");

  useEffect(() => {
    setMode(nativeStoreReady() ? "store" : "web");
  }, []);

  if (mode === "pending") {
    return (
      <button
        type="button"
        disabled
        className="mt-8 w-full rounded-2xl bg-primary py-3.5 text-sm font-semibold text-background opacity-50"
      >
        Subscribe monthly
      </button>
    );
  }

  if (mode === "store") return <StoreBuyButton packId={packId} />;
  if (dodoOn) {
    return (
      <div>
        <DodoBuyButton packId={packId} purchase="subscribe" tone={tone} />
        {allowTopup ? (
          <>
            <DodoBuyButton packId={packId} purchase="topup" tone={tone} />
            <p className="mt-2 text-center text-[11px] text-foreground/55">
              Out of credits mid-month? Buy once — no second subscription.
            </p>
          </>
        ) : null}
      </div>
    );
  }
  return <BuyCreditsButton packId={packId} />;
}
