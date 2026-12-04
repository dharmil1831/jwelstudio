"use client";

export function VideoLogoField({
  logoSrc,
  onLogoFile,
}: {
  logoSrc: string | null;
  onLogoFile: (file: File | null) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-secondary/50 p-3 ring-1 ring-brand-gold/35">
      <p className="text-xs font-semibold uppercase tracking-wide text-primary">
        Logo
      </p>
      <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-brand-gold/50 bg-background px-3 py-3 text-sm transition hover:border-brand-gold hover:bg-primary/5">
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logoSrc}
            alt=""
            className="h-10 w-10 rounded-md object-contain ring-1 ring-brand-gold/40"
          />
        ) : (
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-gold/15 text-brand-gold-deep">
            +
          </span>
        )}
        <span className="font-semibold text-foreground/80">
          {logoSrc ? "Logo added. Tap to replace." : "Upload logo"}
        </span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            onLogoFile(e.target.files?.[0] ?? null);
            e.target.value = "";
          }}
        />
      </label>
      {logoSrc ? (
        <button
          type="button"
          onClick={() => onLogoFile(null)}
          className="self-start text-xs font-semibold text-primary underline"
        >
          Remove logo
        </button>
      ) : null}
      <p className="text-[11px] leading-relaxed text-foreground/55">
        Optional. Shows on the player while you watch. Download is the jewelry clip. No extra credits.
      </p>
    </div>
  );
}
