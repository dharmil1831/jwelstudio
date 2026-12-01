import { LoginTutorial } from "@/components/login-tutorial";
import { LoginGate } from "@/components/login-gate";
import { getAppSettings, youtubeEmbedUrl } from "@/lib/app-settings";
import Link from "next/link";

export const metadata = {
  title: "Log in — Jwelpixel",
  description:
    "Sign in to Jwelpixel with Gmail. Returning users can also use an email code or password.",
  alternates: { canonical: "/login" },
};

export default async function LoginPage() {
  const settings = await getAppSettings();
  const tutorialUrl = youtubeEmbedUrl(settings.loginTutorialVideoUrl);

  return (
    <div className="min-h-screen bg-background px-4 py-10 text-foreground sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="text-sm font-medium text-primary hover:text-accent">
          ← Back home
        </Link>
        <h1 className="jp-heading mt-8 font-[family-name:var(--font-display)] text-3xl font-normal">
          Welcome to Jwelpixel
        </h1>
        <span className="jp-heading-rule !mx-0" />
        <p className="mt-2 text-foreground/70">
          See how the app works, then continue with Gmail to create your account.
        </p>

        <div className="mt-8 grid items-start gap-6 md:grid-cols-2 md:gap-8">
          <LoginTutorial embedUrl={tutorialUrl} rawUrl={settings.loginTutorialVideoUrl} />
          <LoginGate />
        </div>
      </div>
    </div>
  );
}
