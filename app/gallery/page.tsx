import { GalleryGrid } from "@/components/gallery-grid";
import { MobileStudioNav } from "@/components/mobile-studio-nav";
import { getSessionUser } from "@/lib/session";
import Link from "next/link";
import { redirect } from "next/navigation";

export const metadata = {
  title: "Your Studio — Jwelpixel",
  robots: { index: false, follow: false },
};

export default async function GalleryPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-6 pb-10 sm:px-6 lg:px-6 lg:py-16 lg:pb-16">
        <Link href="/" className="hidden text-sm font-medium text-primary hover:text-accent lg:inline">
          ← Create
        </Link>
        <h1 className="jp-heading font-[family-name:var(--font-display)] text-3xl font-normal lg:mt-6">
          Your Studio
        </h1>
        <span className="jp-heading-rule !mx-0" />
        <p className="mt-2 text-foreground/70">Past generations from your account.</p>
        <div className="mt-6 lg:mt-10">
          <GalleryGrid />
        </div>
      </div>
      <div data-bottom-nav className="fixed inset-x-0 bottom-0 z-50 lg:hidden">
        <MobileStudioNav />
      </div>
    </div>
  );
}
