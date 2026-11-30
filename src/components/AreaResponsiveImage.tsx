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
    <picture className={className} style={{ display: "block", width: "100%" }}>
      {mobileSrc && <source media="(max-width: 800px)" srcSet={mobileSrc} />}
      <Image
        src={desktopSrc}
        alt={alt}
        width={1600}
        height={900}
        sizes="(max-width: 800px) 100vw, 50vw"
        style={{ display: "block", width: "100%", height: "auto", objectFit: "cover", ...style }}
        unoptimized
      />
    </picture>
  );
}