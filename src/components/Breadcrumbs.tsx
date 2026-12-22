"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { SiteLocale } from "@/lib/i18n";

const labels: Record<SiteLocale, Record<string, string>> = {
  no: {
    eiendommer: "Boliger",
    omrader: "Områder",
    guide: "Guide",
    magasin: "Magasin",
    kjopsprosessen: "Kjøpsprosessen",
    kjopsprosess: "Kjøpsprosessen",
    "omradeguide-eiendomskjop-i-spania": "Hvor er det best å kjøpe eiendom i Spania?",
    visningstur: "Visningstur",
    kundeomtaler: "Kundeomtaler",
    "om-oss": "Om oss",
    booking: "Få rådgivning",
    "bedriftshytte-spania": "Bedrift",
    "min-side": "Min side",
    personvern: "Personvern",
    informasjonskapsler: "Informasjonskapsler",
    sammenlign: "Sammenlign",
    inland: "Innlandet",
    tomter: "Tomter",
  },
  en: {
    properties: "Properties",
    areas: "Areas",
    guides: "Guides",
    "buying-process": "Buying process",
    compare: "Compare",
    booking: "Booking",
    inland: "Inland",
    "about-freddy": "About Freddy",
    "min-side": "My account",
  },
  de: {
    immobilien: "Immobilien",
    regionen: "Regionen",
    ratgeber: "Ratgeber",
    kaufprozess: "Kaufprozess",
    vergleichen: "Vergleichen",
    termin: "Termin",
    inland: "Inland",
    "ueber-freddy": "Über Freddy",
    "min-side": "Mein Bereich",
  },
  es: {
    propiedades: "Propiedades",
    zonas: "Zonas",
    guias: "Guías",
    "proceso-de-compra": "Proceso de compra",
    cita: "Cita",
    interior: "Interior",
    "sobre-freddy": "Sobre Freddy",
    "mi-area": "Mi área",
  },
};

const homeLabel: Record<SiteLocale, string> = {
  no: "Forside",
  en: "Home",
  de: "Startseite",
  es: "Inicio",
};

const propertyDetailPatterns = [
  /^\/eiendommer\/[^/]+$/,
  /^\/en\/properties\/[^/]+$/,
  /^\/de\/immobilien\/[^/]+$/,
  /^\/es\/propiedades\/[^/]+$/,
];

function humanize(segment: string, locale: SiteLocale, index: number, segments: string[]) {
  if (labels[locale][segment]) return labels[locale][segment];

  const previous = segments[index - 1];
  if (
    previous === "eiendommer" ||
    previous === "properties" ||
    previous === "immobilien" ||
    previous === "propiedades"
  ) {
    return locale === "de" ? "Immobilie" : locale === "en" ? "Property" : locale === "es" ? "Vivienda" : "Bolig";
  }

  return decodeURIComponent(segment)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function Breadcrumbs({ locale = "no", currentLabel }: { locale?: SiteLocale; currentLabel?: string }) {
  const pathname = usePathname() || "/";
  const normalized = pathname.replace(/\/$/, "") || "/";
  if (normalized === "/" || normalized === `/${locale}` || propertyDetailPatterns.some((pattern) => pattern.test(normalized))) {
    return null;
  }

  const rawSegments = normalized.split("/").filter(Boolean);
  const segments = ["en", "de", "es"].includes(rawSegments[0]) ? rawSegments.slice(1) : rawSegments;
  const localePrefix = locale === "no" ? "" : `/${locale}`;

  const isCorporateSection = segments[0] === "bedriftshytte-spania";
  const isAreaSection = segments[0] === "omrader" && segments.length >= 2;
  const areaLabels: Record<string, string> = {
    "costa-blanca-nord": "Costa Blanca Nord",
    "costa-blanca-sor": "Costa Blanca Sør",
    "costa-calida": "Costa Cálida",
    "costa-de-almeria": "Costa de Almería",
    innlandet: "Innlandet",
  };

  const items = isAreaSection
    ? [
        { label: homeLabel[locale], href: localePrefix || "/" },
        { label: labels[locale].omrader || "Områder", href: `${localePrefix}/omrader` },
        ...segments.slice(1).map((segment, index, areaSegments) => ({
          label: index === 0
            ? areaLabels[segment] || humanize(segment, locale, index + 1, segments)
            : humanize(segment, locale, index + 1, segments),
          href: `${localePrefix}/omrader/${areaSegments.slice(0, index + 1).join("/")}`,
        })),
      ]
    : isCorporateSection
    ? [
        { label: homeLabel[locale], href: localePrefix || "/" },
        { label: "Bedriftshytte i Spania", href: `${localePrefix}/bedriftshytte-spania` },
        ...(segments.length === 1
          ? []
          : segments[1] === "guider"
            ? [{ label: "Guider", href: `${localePrefix}/bedriftshytte-spania/guider` }]
            : currentLabel
              ? [
                  { label: "Guider", href: `${localePrefix}/bedriftshytte-spania/guider` },
                  { label: currentLabel, href: `${localePrefix}/${segments.join("/")}` },
                ]
              : segments.slice(1).map((segment, index) => ({
                  label: humanize(segment, locale, index + 1, segments),
                  href: `${localePrefix}/${segments.slice(0, index + 2).join("/")}`
                }))),
      ]
    : [
        { label: homeLabel[locale], href: localePrefix || "/" },
        ...segments.map((segment, index) => {
          const path = segments.slice(0, index + 1).join("/");
          const parentPath = locale === "no" && path === "kjopsprosess" ? "kjopsprosessen" : path;
          return {
            label: humanize(segment, locale, index, segments),
            href: `${localePrefix}/${parentPath}`,
          };
        }),
      ];

  // Explicit titles are also useful for non-corporate articles.
  // Keep the hierarchy intact; only the final label is replaced.
  if (currentLabel && items.length > 1) {
    items[items.length - 1] = { ...items[items.length - 1], label: currentLabel };
  }

  return (
    <nav className="global-breadcrumbs" aria-label={locale === "no" ? "Brødsmuler" : "Breadcrumb"}>
      <ol>
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.href}>
              {isLast ? (
                <span aria-current="page">{item.label}</span>
              ) : (
                <Link href={item.href}>{item.label}</Link>
              )}
              {!isLast ? <span className="breadcrumb-separator" aria-hidden="true">/</span> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
