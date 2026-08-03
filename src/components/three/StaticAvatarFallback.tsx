export function StaticAvatarFallback() {
  return (
    <div className="aspect-square w-full overflow-hidden rounded-md border border-border bg-border/20">
      {/* eslint-disable-next-line @next/next/no-img-element -- a single
          static fallback asset doesn't need next/image's optimization pipeline */}
      <img
        src="/avatar-fallback.webp"
        alt="Illustration of Rikesh Puri"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
