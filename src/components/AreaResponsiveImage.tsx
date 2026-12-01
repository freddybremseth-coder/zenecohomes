import Image from "next/image";
import type { CSSProperties } from "react";

type Props = {
  desktopSrc: string;
  mobileSrc?: string | null;
  alt: string;
  className?: string;
  style?: CSSProperties;
};

/** Keeps the image inside a predictable crop frame on desktop and mobile. */
export function AreaResponsiveImage({ desktopSrc, mobileSrc, alt, className, style }: Props) {
  return (
    <picture className={className} style={{ display: "block", width: "100%", height: "100%" }}>
      {mobileSrc && <source media="(max-width: 800px)" srcSet={mobileSrc} />}
      <Image
        src={desktopSrc}
        alt={alt}
        width={1600}
        height={900}
        sizes="(max-width: 800px) 100vw, 50vw"
        quality={70}
        style={{ ...style, display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: style?.objectPosition ?? "center" }}
      />
    </picture>
  );
}
