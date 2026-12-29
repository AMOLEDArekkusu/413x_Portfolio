import Image from "next/image";

/** Same rule as images.remotePatterns in next.config.js, plus same-origin files. */
const optimizable = (src: string) =>
  src.startsWith("/") || /^https:\/\/[^/]+\.public\.blob\.vercel-storage\.com\//.test(src);

/** Certificate/photo in a dialog: fixed box (no layout shift), served as AVIF/WebP at the right size. */
export function EvidenceImage({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="relative h-[55vh] w-full rounded-[3px] border border-line bg-surface-2">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 768px) 36rem, 92vw"
        unoptimized={!optimizable(src)}
        className="object-contain"
      />
    </div>
  );
}
