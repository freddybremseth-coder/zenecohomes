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
      <img
        src={desktopSrc}
        alt={alt}
        loading="lazy"
        decoding="async"
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", ...style }}
      />
    </picture>
  );
}
