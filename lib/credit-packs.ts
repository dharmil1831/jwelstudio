export type CreditPack = {
  id: string;
  label: string;
  amountPaise: number;
  amountCents: number;
  /** Total credits granted on purchase (base + bonus). */
  credits: number;
  /** Plan generations included in the price. */
  baseCredits: number;
  /** Extra free credits on top of base. */
  bonusCredits: number;
};

export function getCreditPacks(): CreditPack[] {
  return [
    {
      id: "silver",
      label: "Silver",
      amountCents: 900,
      amountPaise: 74900,
      baseCredits: 20,
      bonusCredits: 0,
      credits: 20,
    },
    {
      id: "gold",
      label: "Gold",
      amountCents: 1800,
      amountPaise: 149900,
      baseCredits: 40,
      bonusCredits: 10,
      credits: 50,
    },
    {
      id: "platinum",
      label: "Platinum",
      amountCents: 3600,
      amountPaise: 299900,
      baseCredits: 80,
      bonusCredits: 20,
      credits: 100,
    },
    {
      id: "diamond",
      label: "Diamond",
      amountCents: 9900,
      amountPaise: 824900,
      baseCredits: 180,
      bonusCredits: 50,
      credits: 230,
    },
  ];
}

export function creditPackSummary(pack: CreditPack): string {
  if (pack.bonusCredits > 0) {
    return `${pack.baseCredits} credits + ${pack.bonusCredits} free (${pack.credits} total)`;
  }
  return `${pack.credits} credits / month`;
}
