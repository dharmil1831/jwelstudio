"use client";

export function TutorialVideoPlayer({
  embedUrl,
  title = "Tutorial video",
}: {
  embedUrl: string;
  title?: string;
}) {
  const isDirectVideo = /\.(mp4|webm)(\?|$)/i.test(embedUrl);

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/20 bg-secondary shadow-sm">
      <div className="border-b border-primary/15 px-4 py-3">
        <p className="text-sm font-bold text-foreground">{title}</p>
        <p className="text-xs text-foreground/55">
          Watch how to use this feature in Jwelpixel
        </p>
      </div>
      <div className="aspect-video w-full bg-black">
        {isDirectVideo ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            src={embedUrl}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain"
          />
        ) : (
          <iframe
            title={title}
            src={embedUrl}
            className="h-full w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
}
