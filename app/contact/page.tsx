import { HomeContactForm } from "@/components/home-contact-form";
import { sitePublic } from "@/lib/site-public";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contact — Jwelpixel",
  description: `Email ${sitePublic.supportEmail} for account help, failed generations, and refund requests.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <Link href="/" className="text-sm font-medium text-primary hover:underline">
          ← Back home
        </Link>
      </div>
      <HomeContactForm />
      <section className="mx-auto max-w-6xl px-4 pb-16 text-sm text-foreground/70 sm:px-6">
        <h2 className="font-[family-name:var(--font-display)] text-2xl text-foreground">
          Payments & policies
        </h2>
        <p className="mt-3 max-w-2xl leading-relaxed">
          Credit packs are listed on the{" "}
          <Link href="/pricing" className="text-primary underline">
            pricing page
          </Link>
          . Refund rules are on the{" "}
          <Link href="/refund" className="text-primary underline">
            refund page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
