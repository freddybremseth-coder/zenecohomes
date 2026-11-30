import Image from "next/image";
import Image from "next/image";
import type { CSSProperties } from "react";

type Props = {
  desktopSrc: string;
  mobileSrc?: string | null;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

/** Uses the dedicated mobile crop on small screens and desktop image otherwise. */
export function AreaResponsiveImage({ desktopSrc, mobileSrc, alt, className, style }: Props) {
  return (
    <picture className={className} style={{ display: "block", width: "100%", height: "100%" }}>
      {mobileSrc && <source media="(max-width: 800px)" srcSet={mobileSrc} />}
      <Image
        src={desktopSrc}
        alt={alt}
        fill
        sizes="(max-width: 800px) 100vw, 50vw"
        style={{ objectFit: "cover", ...style }}
        unoptimized
      />
    </picture>
  );
}
