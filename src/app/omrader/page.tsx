import type { Metadata } from "next";
import "./hub.css";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AreaExplorerMap, type AreaExplorerLocation } from "@/components/AreaExplorerMap";
import { Footer } from "@/components/Footer";
import { AreaResponsiveImage } from "@/components/AreaResponsiveImage";

import { getEditorialAreaAltText, getEditorialAreaImage, getEditorialAreaMobileImage } from "@/lib/areaVisuals";
import { AreaPhotoCredit } from "@/components/AreaPhotoCredit";
import { SiteHeader } from "@/components/SiteHeader";
import { homeLanguageLinks } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ZenEcoHomes områder i Spania | Costa Blanca og Costa Calida",
  description:
    "Bli kjent med områdene ZenEcoHomes spesialiserer seg på langs Costa Blanca, Costa Cálida og i det spanske innlandet. Utforsk regionene og byene.",
  alternates: { canonical: "/omrader" },
};

const regions = [
  {
    key: "costa-blanca-nord",
    title: "Costa Blanca Nord",
    href: "/omrader/costa-blanca-nord",
    propertyHref: "/eiendommer?region=costa-blanca-nord",
    towns: [
      { name: "Altea", href: "/omrader/costa-blanca-nord/altea" },
      { name: "Albir", href: "/omrader/costa-blanca-nord/albir" },
      { name: "Benidorm", href: "/omrader/costa-blanca-nord/benidorm" },
      { name: "Finestrat", href: "/omrader/costa-blanca-nord/finestrat" },
    ],
    text:
      "Costa Blanca Nord kombinerer fjell, hav og etablerte helårsbyer. Her finner du alt fra urbane leiligheter og moderne nybygg til villaområder i høyden. Regionen passer særlig godt for kjøpere som vil ha tydelige bymiljøer, gode servicetilbud og kort vei mellom strand, natur og hverdagsliv.",
  },
  {
    key: "costa-blanca-sor",
    title: "Costa Blanca Sør",
    href: "/omrader/costa-blanca-sor",
    propertyHref: "/eiendommer?region=costa-blanca-sor",
    towns: [
      { name: "Torrevieja", href: "/omrader/costa-blanca-sor/torrevieja" },
      { name: "Guardamar", href: "/omrader/costa-blanca-sor/guardamar" },
      { name: "Orihuela Costa", href: "/omrader/costa-blanca-sor/orihuela-costa" },
      { name: "Ciudad Quesada", href: "/omrader/costa-blanca-sor/ciudad-quesada" },
    ],
    text:
      "Costa Blanca Sør har et stort og variert boligmarked med lange strender, golf, internasjonale bomiljøer og mange nyere boligprosjekter. Områdene rundt Guardamar, Torrevieja, Ciudad Quesada og Orihuela Costa gir ulike kombinasjoner av helårsliv, feriebolig og enkel tilgang til Alicante-Elche flyplass.",
  },
  {
    key: "costa-calida",
    title: "Costa Calida",
    href: "/omrader/costa-calida",
    propertyHref: "/eiendommer?region=costa-calida",
    towns: [
      { name: "Los Alcázares", href: "/omrader/costa-calida/los-alcazares" },
      { name: "San Pedro del Pinatar", href: "/omrader/costa-calida/san-pedro-del-pinatar" },
      { name: "La Manga", href: "/omrader/costa-calida/la-manga" },
      { name: "San Javier", href: "/omrader/costa-calida/san-javier" },
    ],
    text:
      "Costa Cálida ligger i Murcia-regionen og byr på både Mar Menor, Middelhavet, golf og roligere kystbyer. Regionen er aktuell for kjøpere som ønsker et alternativ til Costa Blanca, med områder som San Pedro del Pinatar, Los Alcázares og La Manga og et variert tilbud av nyere boliger.",
  },
  {
    key: "innlandet",
    title: "Innlandet i Spania",
    href: "/omrader/innlandet",
    propertyHref: "/eiendommer?region=innlandet",
    towns: [
      { name: "Biar", href: "/omrader/innlandet/biar" },
      { name: "Pinoso", href: "/omrader/innlandet/pinoso" },
      { name: "Villena", href: "/omrader/innlandet/villena" },
      { name: "Sax", href: "/omrader/innlandet/sax" },
    ],
    text:
      "Innlandet passer for deg som vil ha mer plass, større tomter og et roligere spansk hverdagsliv. Her kan du finne tradisjonelle landsbyhus, fincaer og tomter – og i mange områder også muligheten til å bygge en moderne bolig når tomt, regulering og tekniske forhold gjør det mulig.",
  },
];

const mapLocations: AreaExplorerLocation[] = [
  {
    id: "costa-blanca-nord",
    name: "Costa Blanca Nord",
    lat: 38.62,
    lng: -0.03,
    region: "Costa Blanca",
    description: "Nord for Alicante med fjell, hav og etablerte helårsbyer.",
    href: "/omrader/costa-blanca-nord",
    propertyHref: "/eiendommer?region=costa-blanca-nord",
  },
  {
    id: "costa-blanca-sor",
    name: "Costa Blanca Sør",
    lat: 38.02,
    lng: -0.69,
    region: "Costa Blanca",
    description: "Sør for Alicante med strender, golf og et stort internasjonalt boligmarked.",
    href: "/omrader/costa-blanca-sor",
    propertyHref: "/eiendommer?region=costa-blanca-sor",
  },
  {
    id: "costa-calida",
    name: "Costa Cálida",
    lat: 37.77,
    lng: -0.85,
    region: "Murcia",
    description: "Murcia-kysten med Mar Menor, Middelhavet og golfområder.",
    href: "/omrader/costa-calida",
    propertyHref: "/eiendommer?region=costa-calida",
  },
  {
    id: "innlandet",
    name: "Innlandet",
    lat: 38.43,
    lng: -0.89,
    region: "Alicante og Murcia",
    description: "Byer, landsbyer og landlige områder med mer plass og større tomter.",
    href: "/omrader/innlandet",
    propertyHref: "/eiendommer?region=innlandet",
  },
];

export default async function AreasPage() {
  // Each regional overview has a named, documented exemplar city.
  // Never select a random feed profile or claim a single photo depicts an entire region.
  const representativeTowns: Record<string, string> = {
    "costa-blanca-nord": "Alicante",
    "costa-blanca-sor": "Guardamar del Segura",
    "costa-calida": "Los Alcázares",
    innlandet: "Villena",
  };
  const regionImages = Object.fromEntries(
    regions.map((region) => [region.key, getEditorialAreaImage(representativeTowns[region.key])]),
  ) as Record<string, string | null>;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": "https://www.zenecohomes.com/omrader#collection",
        url: "https://www.zenecohomes.com/omrader",
        name: "Områdene ZenEcoHomes jobber i: Costa Blanca, Costa Calida og innlandet",
        mainEntity: {
          "@type": "ItemList",
          itemListElement: regions.map((region, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: region.title,
            url: `https://www.zenecohomes.com${region.href}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Forside", item: "https://www.zenecohomes.com/" },
          { "@type": "ListItem", position: 2, name: "Områder", item: "https://www.zenecohomes.com/omrader" },
        ],
      },
    ],
  };

  return (
    <main id="main-content" className="areas-page areas-hub-v2 landing-typography">
      <SiteHeader languageLinks={homeLanguageLinks("no")} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <section className="page-hero compact-hero">
        <p className="eyebrow">Våre områder</p>
        <h1>Områdene ZenEcoHomes jobber i: Costa Blanca, Costa Calida og innlandet</h1>
        <p>
          ZenEcoHomes spesialiserer seg på boligmarkedet langs Costa Blanca, Costa Calida og i det spanske innlandet. Bli kjent med regionene, byene og boligområdene hvor vi hjelper våre kunder med å finne sitt nye hjem.
        </p>
        <div className="hero-actions">
          <Link className="contact-button" href="/eiendommer">Se boliger til salgs i Spania <ArrowRight size={17} /></Link>
        </div>
      </section>

      <section className="section" aria-labelledby="region-overview-heading">
        <div className="section-heading" style={{ maxWidth: 860 }}>
          <h2 id="region-overview-heading">Bli kjent med våre boligområder på Costa Blanca og omegn</h2>
          <p>Costa Blanca ligger sørøst i Spania, i Alicante-provinsen, og strekker seg over 200 kilometer langs Middelhavet, fra Dénia i nord til Pilar de la Horadada i sør. Kysten deles gjerne inn i Costa Blanca Nord og Costa Blanca Sør.</p>
          <p>Sør for Costa Blanca ligger Costa Cálida i Murcia-regionen. Beveger du deg innover i landet, finner du tradisjonelle spanske landsbyer, vinområder og landlige eiendommer. Vi har spesialisert oss på boligmarkedet i disse fire områdene, som du kan bli bedre kjent med nedenfor.</p>
        </div>
        <div className="region-overview-list">
        {regions.map((region, index) => (
          <article className="region-overview-card" key={region.key}>
            <div className="region-overview-image">
              <AreaResponsiveImage
                desktopSrc={regionImages[region.key] || ""}
                mobileSrc={getEditorialAreaMobileImage(representativeTowns[region.key])}
                alt={getEditorialAreaAltText(representativeTowns[region.key])}
                priority={index === 0}
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="region-overview-copy">
              <h3>{region.title}</h3>
              <AreaPhotoCredit areaName={representativeTowns[region.key]} />
              <p>{region.text}</p>
              <div className="region-overview-actions">
                <Link className="contact-button" href={region.href}>
                  Utforsk {region.title}
                </Link>
                <Link className="text-button" href={region.propertyHref}>
                  Se boliger i {region.title}
                </Link>
              </div>
              <nav className="region-town-links" aria-label={`Områder i ${region.title}`}>
                {region.towns.map((town, townIndex) => (
                  <span key={town.href}>
                    {townIndex > 0 && <span aria-hidden="true"> · </span>}
                    <Link href={town.href}>{town.name}</Link>
                  </span>
                ))}
              </nav>
            </div>
          </article>
        ))}
        </div>
      </section>

      <AreaExplorerMap
        locations={mapLocations}
        label="Kart over Costa Blanca og områdene rundt"
        intro="Kartet viser omtrent hvor de fire hovedområdene ligger i forhold til hverandre. Bruk det som orientering før du går videre til region- og byguidene."
      />
      <section className="section" aria-labelledby="area-choice-heading">
        <div className="section-heading" style={{ maxWidth: 860 }}>
          <h2 id="area-choice-heading">Usikker på hvilket område som passer deg?</h2>
          <p>Fra etablerte kystbyer og strandnære boligområder til mindre landsbyer omgitt av fjell og vinmarker – Costa Blanca og områdene rundt byr på store variasjoner. Hvor du vil trives best, avhenger blant annet av budsjett, livsstil og hvordan du ønsker å bruke boligen.</p>
          <p>I vår <Link className="area-context-link" href="/guide/omradeguide-eiendomskjop-i-spania">områdeguide for boligkjøp i Spania</Link> ser vi nærmere på forskjellene mellom regionene og hvilke forhold du bør ta hensyn til når du velger område.</p>
        </div>
      </section>
      <section className="section" aria-labelledby="area-expertise-heading">
        <div className="section-heading" style={{ maxWidth: 860 }}>
          <h2 id="area-expertise-heading">Lokal kunnskap og personlig oppfølging</h2>
          <p>Å kjenne boligmarkedet handler om mer enn å kjenne boligprisene. Gjennom vår lokale tilstedeværelse på Costa Blanca har vi god kjennskap til de ulike byene, nabolagene og boligprosjektene. Det gjør at vi kan gi deg råd basert på dine ønsker, behov og fremtidsplaner.</p>
          <p>Vi hjelper deg gjennom hele prosessen med å <Link className="area-context-link" href="/guide/kjope-bolig-i-spania">kjøpe bolig i Spania</Link>, fra valg av område til overtakelse av din nye bolig.</p>
          <div className="hero-actions">
            <Link className="contact-button" href="/om-oss">Bli bedre kjent med teamet bak ZenEcoHomes <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="area-visit-heading">
        <div className="section-heading" style={{ maxWidth: 860 }}>
          <h2 id="area-visit-heading">Opplev Costa Blanca med en lokal rådgiver</h2>
          <p>Ønsker du å bli bedre kjent med områdene vi jobber i? På en visningstur med ZenEcoHomes får du muligheten til å utforske ulike boligområder, besøke aktuelle eiendommer og oppleve nærmiljøet sammen med en lokal rådgiver.</p>
          <p>Er du fortsatt tidlig i prosessen, arrangerer vi også digitale informasjonsmøter hvor du kan lære mer om boligmarkedet og stille spørsmål før du planlegger reisen.</p>
          <div className="hero-actions">
            <Link className="contact-button" href="/visningstur">Les mer om våre visningsturer <ArrowRight size={17} /></Link>
            <Link className="text-button" href="/informasjonsmote">Meld deg på informasjonsmøte</Link>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
