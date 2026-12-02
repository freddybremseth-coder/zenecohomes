import Image, { getImageProps } from "next/image";
import type { CSSProperties } from "react";

type Props = {
  desktopSrc: string;
  mobileSrc?: string | null;
  alt: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
};

/** Keeps the image inside a predictable crop frame on desktop and mobile. */
export function AreaResponsiveImage({ desktopSrc, mobileSrc, alt, className, style, priority = false }: Props) {
  const mobileImageProps = mobileSrc
    ? getImageProps({
        src: mobileSrc,
        alt,
        width: 1600,
        height: 900,
        sizes: "100vw",
        quality: 70,
      }).props
    : null;

  return (
    <picture className={className} style={{ display: "block", width: "100%", height: "100%" }}>
      {mobileImageProps && (
        <source
          media="(max-width: 800px)"
          srcSet={mobileImageProps.srcSet}
          sizes={mobileImageProps.sizes}
        />
      )}
      <Image
        src={desktopSrc}
        alt={alt}
        width={1600}
        height={900}
        sizes="(max-width: 800px) 100vw, 50vw"
        quality={70}
        priority={priority}
        fetchPriority={priority ? "high" : "auto"}
        style={{ ...style, display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: style?.objectPosition ?? "center" }}
      />
    </picture>
  );
}
