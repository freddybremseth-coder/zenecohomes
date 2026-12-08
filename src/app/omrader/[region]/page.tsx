import Image from "next/image";
import { AreaResponsiveImage } from "@/components/AreaResponsiveImage";
import { AreaPhotoCredit } from "@/components/AreaPhotoCredit";
import { NoBreakName } from "@/components/ProtectedPlaceName";
import Link from "next/link";
import { ArrowRight, BookOpen, MapPin, ShieldCheck } from "lucide-react";
import { AreaExplorerMap, type AreaExplorerLocation } from "@/components/AreaExplorerMap";
import { Footer } from "@/components/Footer";
import { MeetFreddy } from "@/components/MeetFreddy";
import { PropertyCard } from "@/components/PropertyCard";
import { SiteHeader } from "@/components/SiteHeader";
import { areaPresentationImage, placeBookForArea } from "@/lib/areaGuideContent";
import { getEditorialAreaAltText, getEditorialAreaMobileImage } from "@/lib/areaVisuals";
import { oneLineAreaText, splitAreaParagraphs } from "@/lib/areaDescriptionText.mjs";
import { areaProfileSlug } from "@/lib/areaRoutes";
import { getAreaMapCoordinate } from "@/lib/areaMapLocations";
import { booksForRegion, bookUrl, generalGuideBook } from "@/lib/books";
import { homeLanguageLinks } from "@/lib/i18n";
import {
  areaMatchesRegion,
  getAreaProfiles,
  getProperties,
  propertyMatchesRegion,
  type RegionKey,
  regions,
} from "@/lib/realtyflow";

export const dynamic = "force-dynamic";

const regionCopy: Record<RegionKey, { title: string; intro: string; proof: string[] }> = {
  "costa-blanca-nord": {
    title: "Costa Blanca Nord",
    intro:
      "Costa Blanca Nord strekker seg fra Alicante i sør til Dénia i nord og kjennetegnes av et kupert landskap, sjarmerende kystbyer og et variert boligmarked. Her finner du alt fra sentrale leiligheter nær stranden til moderne villaer med utsikt over Middelhavet.",
    proof: ["Sterke områder for helårsbruk", "God forbindelse til Alicante og Valencia", "Mange moderne villa- og leilighetsprosjekter"],
  },
  "costa-blanca-sor": {
    title: "Costa Blanca Sør",
    intro:
      "Costa Blanca Sør har et stort og variert boligtilbud og mange områder som passer for strandliv, golf og enkel hverdag. Her finner du blant annet Torrevieja, Orihuela Costa, Guardamar, Ciudad Quesada og Santa Pola.",
    proof: ["Stort utvalg av nybygg", "Mange golf- og strandnære prosjekter", "Praktisk forbindelse til Alicante-Elche flyplass"],
  },
  "costa-calida": {
    title: "Costa Cálida",
    intro:
      "Costa Calida og Murcia-regionen passer for deg som ønsker nye prosjekter, golfresorter, roligere omgivelser og et annet alternativ til Costa Blanca. Områdene rundt Los Alcazares, San Pedro del Pinatar, La Manga og Altaona er særlig aktuelle.",
    proof: ["Bredt utvalg av nybygg og golfprosjekter", "Mar Menor, Middelhavet og roligere kystbyer", "Murcia-regionen som alternativ til Costa Blanca"],
  },
  "costa-de-almeria": {
    title: "Costa de Almería",
    intro: "Almería-provinsen strekker seg fra Pulpí og San Juan de los Terreros i øst til Almerimar og områdene vest for Almería by. Avstandene er store, så velg sted ut fra reisevei, helårstilbud og boligtype.",
    proof: ["Egen provins i Andalucía – ikke Murcia", "Kystbyer, strender og nye boligprosjekter", "Store forskjeller i reisevei og nærmiljø"],
  },
  innlandet: {
    title: "Bolig i innlandet i Alicante og Murcia",
    intro:
      "Innlandet passer for deg som vil ha spanske landsbyer og byer, større tomter, fincaer og moderne villaer med mer plass rundt boligen. Avstanden til kyst og flyplass varierer betydelig etter område. Her finner du blant annet Biar, Busot, Villena, Sax, Castalla, Pinoso, Hondón de las Nieves, Aspe, Novelda og Jumilla.",
    proof: ["Fincaer, landsbyhus, tomter og moderne villaer", "Mange levende helårssamfunn", "Lokal erfaring gjennom familiens oliveneiendom i Biar"],
  },
};

const regionEditorial: Partial<Record<RegionKey, { heading: string; intro: string; sections: { heading: string; body: string }[] }>> = {
  "costa-blanca-nord": {
    heading: "Kystbyer, fjell og helårsliv nord for Alicante",
    intro:
      "Costa Blanca Nord består av flere tydelige lokalsamfunn med store forskjeller i pris, terreng og hverdagsliv. Det viktigste er derfor ikke bare å velge nord, men å finne byen og nabolaget som passer måten du faktisk ønsker å bo på.",
    sections: [
      {
        heading: "Mer enn strand og ferie",
        body:
          "Altea, Albir, Benidorm, Dénia og flere av de andre byene har et omfattende helårsliv med butikker, restauranter, helse- og servicetilbud. Det gjør regionen aktuell både for feriebolig, lengre opphold og permanent flytting.",
      },
      {
        heading: "Terrenget påvirker boligvalget",
        body:
          "Fjell og åser gir mange boliger utsikt, men kan også bety brattere veier, mer bilbruk og større avstand til sentrum. En adresse med havutsikt kan derfor gi en helt annen hverdag enn en bolig i gangavstand til strand og butikker.",
      },
      {
        heading: "Boligmarkedet varierer mye",
        body:
          "Du finner alt fra sentrale leiligheter til nye boligprosjekter og villaer i høyden. Pris og tilgjengelighet bør vurderes by for by og prosjekt for prosjekt, ikke som én gjennomsnittlig pris for hele Costa Blanca Nord.",
      },
    ],
  },
  "costa-blanca-sor": {
    heading: "Strender, golf og et stort boligmarked sør for Alicante",
    intro:
      "Costa Blanca Sør har mange internasjonale boligområder og et bredt utvalg av både nye og etablerte boliger. Regionen er lett tilgjengelig fra Alicante-Elche flyplass, men forskjellen mellom en levende by og en ren ferieurbanisasjon kan være stor.",
    sections: [
      {
        heading: "Mange ulike måter å bo på",
        body:
          "Guardamar og Santa Pola har tydelige bysentrum, mens Torrevieja er en større helårsby. Orihuela Costa og Ciudad Quesada består i større grad av boligområder og urbanisasjoner. Det påvirker gange, bilbruk og hvordan stedet oppleves utenfor høysesongen.",
      },
      {
        heading: "Golf og strand er sterke drivere",
        body:
          "Regionen har lange strender, marinaer og flere kjente golfområder. For kjøpere som prioriterer enkel feriehverdag, utendørsliv og et stort internasjonalt miljø finnes det mange alternativer innen relativt korte avstander.",
      },
      {
        heading: "Se på nabolaget – ikke bare kommunen",
        body:
          "Samme kommune kan romme svært forskjellige boligområder. Avstand til strand, butikker, skole, golf og helårsservice bør derfor vurderes konkret før du begynner å sammenligne selve boligene.",
      },
    ],
  },
  "costa-calida": {
    heading: "Murcia-kysten, Mar Menor og et roligere alternativ",
    intro:
      "Costa Cálida ligger i Murcia-regionen sør for Costa Blanca. Her finner du både kystbyer ved Mar Menor, Middelhavsstrender og golfområder lenger inn. Regionen kan passe kjøpere som ønsker et annet tempo og vil sammenligne flere alternativer før de bestemmer seg.",
    sections: [
      {
        heading: "Mar Menor gir området en egen karakter",
        body:
          "Los Alcázares, San Javier og San Pedro del Pinatar ligger rundt Mar Menor, mens La Manga skiller lagunen fra Middelhavet. Det gir andre typer strender, vannsport og bomiljøer enn mange steder på Costa Blanca.",
      },
      {
        heading: "Flyplass og reisevei må vurderes konkret",
        body:
          "Región de Murcia International Airport er den regionale flyplassen, mens Alicante-Elche også kan være praktisk fra den nordlige delen av Costa Cálida. Flytilbud og faktisk kjøretid bør inngå i områdevalget.",
      },
      {
        heading: "By, resort eller kystsamfunn",
        body:
          "Boligmarkedet spenner fra leiligheter i etablerte kystbyer til nyere prosjekter og golfresorter. Det er derfor viktig å skille mellom steder som lever hele året og områder som i større grad er bygget rundt ferie og resortliv.",
      },
    ],
  },
};

const regionSeo: Record<RegionKey, { title: string; description: string }> = {
  "costa-blanca-nord": {
    title: "Costa Blanca Nord – områder og boliger | ZenEcoHomes",
    description:
      "Costa Blanca Nord kombinerer vakre kystbyer, fjellandskap og et variert boligmarked. Bli kjent med byene, sammenlign boligpriser og utforsk boligtilbudet.",
  },
  "costa-blanca-sor": {
    title: "Costa Blanca Sør | Nybygg og boliger | Zen Eco Homes",
    description:
      "Costa Blanca Sør: sammenlign Torrevieja, Guardamar, Ciudad Quesada, Orihuela Costa og Santa Pola. Se nybygg, boliger og råd før kjøp i Spania.",
  },
  "costa-calida": {
    title: "Costa Cálida Spania | Nybygg og boliger | Zen Eco Homes",
    description:
      "Costa Cálida: sammenlign Los Alcázares, San Pedro del Pinatar, La Manga og Murcia-områder. Se nybygg, boliger og råd før et trygt boligkjøp i Spania.",
  },
  "costa-de-almeria": {
    title: "Costa de Almería | Boliger og nybygg | Zen Eco Homes",
    description: "Se boliger og nybygg i Almería-provinsen: Pulpí, San Juan de los Terreros, Vera, Mojácar og Almerimar. Sammenlign beliggenhet og reisevei før kjøp.",
  },
  innlandet: {
    title: "Innlandet i Spania | Tomter og boliger | Zen Eco Homes",
    description:
      "Innlandet i Spania: sammenlign Pinoso, Biar, Aspe, Villena og andre områder. Se tomter, moderne boliger og råd om bygging og trygg kjøpsprosess.",
  },
};

const regionFaq: Record<RegionKey, { q: string; a: string }[]> = {
  "costa-blanca-nord": [
    {
      q: "Hvor langt er det til flyplassen fra Costa Blanca Nord?",
      a: "Det varierer med sted. Med bil er Altea rundt 44 minutter, Calpe rundt 52 minutter og Dénia rundt 1 time og 7 minutter fra Alicante-Elche flyplass under normale forhold. Dénia og Jávea kan også ha Valencia flyplass som et alternativ.",
    },
    {
      q: "Kan man bo på Costa Blanca Nord hele året?",
      a: "Ja. Mange av byene er etablerte helårssamfunn med butikker, skoler, helsetjenester og lokalt næringsliv også utenom turistsesongen. Servicenivået varierer mellom kommunene.",
    },
    {
      q: "Er Costa Blanca Nord dyrere enn Costa Blanca Sør?",
      a: "Det finnes ikke én prisforskjell som gjelder hele nord og sør. Pris påvirkes av by, nabolag, utsikt, nybyggstandard, tomt og avstand til sjøen. Vi sammenligner derfor konkrete områder og boliger fremfor å bruke én regionpris.",
    },
  ],
  "costa-blanca-sor": [
    {
      q: "Hvorfor velge Costa Blanca Sør?",
      a: "Sør har et stort utvalg av nybygg, mange golfbaner, lange strender og store internasjonale miljøer. Pris og standard varierer betydelig mellom de enkelte områdene og prosjektene.",
    },
    {
      q: "Hvor nær er flyplassen fra Costa Blanca Sør?",
      a: "Avstanden varierer mye: Santa Pola er rundt 13 minutter med bil fra Alicante-Elche flyplass, Guardamar rundt 29 minutter, Torrevieja rundt 41 minutter og Orihuela Costa rundt 49 minutter under normale forhold.",
    },
    {
      q: "Passer Costa Blanca Sør for helårsbruk?",
      a: "Ja, mange steder har store etablerte helårsmiljøer og god service. Enkelte rene ferieurbanisasjoner er likevel betydelig roligere utenfor høysesongen, så vi vurderer det konkrete området.",
    },
  ],
  "costa-calida": [
    {
      q: "Hva kjennetegner Costa Cálida?",
      a: "Murcia-kysten omfatter blant annet Mar Menor, Middelhavskyst, golfresorter og både ferieområder og helårssamfunn. Karakteren varierer mye mellom La Manga, San Pedro del Pinatar, Los Alcázares og områdene lenger inn i regionen.",
    },
    {
      q: "Hvilken flyplass bruker man på Costa Cálida?",
      a: "Región de Murcia International Airport (Corvera) betjener Murcia-regionen. Alicante-Elche flyplass kan også være praktisk fra deler av den nordlige Costa Cálida; hvilken som er best avhenger av det konkrete stedet og flytilbudet.",
    },
    {
      q: "Er Costa Cálida rimeligere enn Costa Blanca?",
      a: "Ikke nødvendigvis. Pris avhenger av sted, prosjekt, boligtype, kvalitet og tilbud i markedet. Vi sammenligner konkrete alternativer i stedet for å anta at én hel region alltid er billigere enn en annen.",
    },
  ],
  "costa-de-almeria": [
    {
      q: "Er Costa de Almería det samme som Costa Cálida?",
      a: "Nei. Costa de Almería ligger i Andalucía, mens Costa Cálida ligger i Murcia-regionen. Begge har kyst mot Middelhavet, men geografien og reiseveiene er forskjellige.",
    },
    {
      q: "Hvilke områder er med i boligsøket for Almería?",
      a: "Vi viser annonser fra hele Almería-provinsen, blant annet Pulpí, San Juan de los Terreros, Vera, Mojácar og Almerimar, når boliger er tilgjengelige i vår import.",
    },
  ],
  innlandet: [
    {
      q: "Hvor langt er innlandet fra kysten og flyplassen?",
      a: "Det varierer betydelig. Flere områder i Alicante-provinsen ligger omtrent 20–60 minutter fra Alicante-Elche flyplass, mens dypere innlandsområder ligger lenger unna. Jumilla ligger for eksempel rundt 1 time og 15 minutter med bil fra Alicante-Elche flyplass og rundt 1 time og 4 minutter fra Murcia (Corvera). Kystavstanden varierer tilsvarende.",
    },
    {
      q: "Hva får jeg for pengene i innlandet kontra kysten?",
      a: "Innlandet gir ofte mulighet til å vurdere større tomter, fincaer, landsbyhus og moderne villaer på egen tomt. Men pris og byggekostnad må vurderes konkret sammen med tomt, regulering, vann, strøm, adkomst og grunnforhold.",
    },
    {
      q: "Er innlandslandsbyene levende hele året?",
      a: "Mange innlandsbyer har et lokalt helårsliv basert på landbruk, industri, handel og tjenester, men størrelse og servicetilbud varierer. Derfor vurderer vi skole, helsetjenester, butikker og transport for det konkrete stedet kunden vurderer.",
    },
  ],
};

export function generateStaticParams() {
  return regions.map((region) => ({ region: region.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ region: RegionKey }> }) {
  const { region } = await params;
  const copy = regionCopy[region];
  const seo = regionSeo[region];
  return {
    title: seo?.title || copy?.title || "Område i Spania | Zen Eco Homes",
    description: seo?.description || copy?.intro || "Finn nybygg og områder i Spania med Zen Eco Homes.",
    alternates: {
      canonical: `/omrader/${region}`,
    },
  };
}

export default async function RegionPage({ params }: { params: Promise<{ region: RegionKey }> }) {
  const { region } = await params;
  const selected = regions.find((item) => item.key === region);
  const copy = regionCopy[region];

  if (!selected || !copy) {
    return (
      <main>
        <SiteHeader languageLinks={homeLanguageLinks("no")} />
        <section className="page-hero compact-hero">
          <h1>Område ikke funnet</h1>
          <Link className="text-button light" href="/omrader">Til områder</Link>
        </section>
        <Footer />
      </main>
    );
  }

  const [profiles, properties] = await Promise.all([getAreaProfiles(), getProperties(0, "zeneco")]);
  const regionProfiles = profiles
    .filter((profile) => areaMatchesRegion(profile, region))
    .sort((a, b) => a.name.localeCompare(b.name, "nb"));
  const regionProperties = properties.filter((property) => propertyMatchesRegion(property, region));
  const regionBooks = booksForRegion(region);
  const editorial = regionEditorial[region];
  const mapLocations: AreaExplorerLocation[] = regionProfiles.flatMap((profile) => {
    const coordinates = getAreaMapCoordinate(profile.name);
    if (!coordinates) return [];
    return [{
      id: areaProfileSlug(profile),
      name: profile.name,
      ...coordinates,
      region: selected.label,
      description: oneLineAreaText(profile.hero_blurb) || oneLineAreaText(profile.description) || `Les om ${profile.name} før du velger bolig.`,
      image: areaPresentationImage(profile, properties) || undefined,
      href: `/omrader/${region}/${areaProfileSlug(profile)}`,
      propertyHref: `/eiendommer?region=${region}&area=${encodeURIComponent(profile.name)}`,
    }];
  });
  const isNorth = region === "costa-blanca-nord";
  const regionFaqItems = isNorth ? [] : regionFaq[region as RegionKey] || [];
  const pageJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `https://www.zenecohomes.com/omrader/${region}#collection`,
        url: `https://www.zenecohomes.com/omrader/${region}`,
        name: copy.title,
        mainEntity: {
          "@type": "ItemList",
          itemListElement: regionProfiles.map((profile, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: profile.name,
            url: `https://www.zenecohomes.com/omrader/${region}/${areaProfileSlug(profile)}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Forside", item: "https://www.zenecohomes.com/" },
          { "@type": "ListItem", position: 2, name: "Områder", item: "https://www.zenecohomes.com/omrader" },
          { "@type": "ListItem", position: 3, name: copy.title, item: `https://www.zenecohomes.com/omrader/${region}` },
        ],
      },
      ...(regionFaqItems.length
        ? [{
            "@type": "FAQPage",
            mainEntity: regionFaqItems.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          }]
        : []),
    ],
  };

  return (
    <main id="main-content">
      <SiteHeader languageLinks={homeLanguageLinks("no")} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageJsonLd) }} />
      <section className="page-hero compact-hero image-hero" style={{ backgroundImage: "linear-gradient(110deg, #192e3b, #36576a)", ...(isNorth ? { textAlign: "left", alignItems: "flex-start" } : {}) }}>
        <p className="eyebrow">Regionguide</p>
        <h1>{copy.title}</h1>
        <p>{copy.intro}</p>
        <div className="portal-actions" style={isNorth ? { justifyContent: "flex-start" } : undefined}>
          <Link className="contact-button" href={`/eiendommer?region=${region}`}>
            {isNorth ? "Se boliger til salgs på Costa Blanca Nord" : `Se ${regionProperties.length} boliger`} <ArrowRight size={18} />
          </Link>
          {!isNorth && <Link className="text-button light" href="/kjopsprosessen">
            Slik kjøper du trygt
          </Link>}
        </div>
      </section>

      {isNorth ? <NorthOverview /> : <section className="section region-landing-grid">
        <article>
          <p className="eyebrow">Vurdering</p>
          <h2>Passer området for deg?</h2>
          <p>{selected.description}</p>
          <div className="region-proof-list">
            {copy.proof.map((item) => (
              <span key={item}>
                <ShieldCheck size={17} /> {item}
              </span>
            ))}
          </div>
        </article>
        <aside
          aria-label="Regionen i tall"
          style={{ backgroundColor: "#fcfbf8", color: "#172027" }}
        >
          <strong style={{ color: "#806436" }}>{regionProperties.length}</strong>
          <span style={{ color: "#596976" }}>publiserte boliger i regionen</span>
          <strong style={{ color: "#806436" }}>{regionProfiles.length}</strong>
          <span style={{ color: "#596976" }}>områdeprofiler fra oss</span>
        </aside>
      </section>}

      {!isNorth && editorial && (
        <section className="section region-editorial">
          <div className="section-heading">
            <p className="eyebrow">Regionen i praksis</p>
            <h2>{editorial.heading}</h2>
            <p>{editorial.intro}</p>
          </div>
          <div className="region-editorial-grid">
            {editorial.sections.map((item) => (
              <article key={item.heading}>
                <h3>{item.heading}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {mapLocations.length > 0 && (
        <AreaExplorerMap
          locations={mapLocations}
          label={isNorth ? "Kart over Costa Blanca Nord" : `Se stedene i ${selected.label} på kartet`}
          intro="Kartet gjør det enklere å forstå avstander og beliggenhet før du går videre til den enkelte byguiden."
        />
      )}

      {regionProfiles.length > 0 && (
        <section className={`section area-profile-grid region-area-section${region === "innlandet" ? " region-innlandet" : ""}`}>
          <div className="section-heading" style={isNorth ? { textAlign: "left", alignItems: "flex-start", marginInline: 0 } : undefined}>
            <p className="eyebrow">Steder</p>
            <h2>{isNorth ? "Bli kjent med byene på Costa Blanca Nord" : `Områder i ${selected.label}`}</h2>
            <p>{isNorth ? "Hver by har sitt særpreg, og det er store forskjeller i boligtilbud, prisnivå og hverdagsliv. Bli bedre kjent med de ulike byene, og utforsk hvilke boliger som er til salgs i hvert enkelt område." : "Les om stedet her først."}</p>
          </div>
          {regionProfiles.map((profile) => {
            const image = areaPresentationImage(profile, properties);
            const book = placeBookForArea(profile.name);
            return (
              <article className="area-profile-card" key={profile.id || profile.name}>
                <div className="area-profile-photo">
                  {image ? (
                    <AreaResponsiveImage desktopSrc={image} mobileSrc={getEditorialAreaMobileImage(profile.name)} alt={getEditorialAreaAltText(profile.name)} style={{ objectFit: "cover" }} />
                  ) : (
                    <div role="status" className="resilient-image-placeholder" style={{ padding: "2rem", height: "100%", display: "grid", placeItems: "center", textAlign: "center" }}>
                      Stedsfoto mangler for {profile.name}
                    </div>
                  )}
                </div>
                <section>
                  <span>{profile.region || selected.label}</span>
                  <h3><NoBreakName name={profile.name} /></h3>
                  <AreaPhotoCredit areaName={profile.name} />
                  {isNorth ? (
                    <p>{northTownSummary(profile.name, oneLineAreaText(profile.hero_blurb) || oneLineAreaText(profile.description))}</p>
                  ) : region === "innlandet" ? (
                    <>
                      {profile.hero_blurb && <strong>{oneLineAreaText(profile.hero_blurb)}</strong>}
                      {splitAreaParagraphs(profile.description).map((paragraph, index) => <p key={`region-description-${index}`}>{paragraph}</p>)}
                    </>
                  ) : (
                    <>
                      {profile.hero_blurb && <strong>{oneLineAreaText(profile.hero_blurb)}</strong>}
                      {splitAreaParagraphs(profile.description).slice(0, 1).map((paragraph, index) => (
                        <p key={`region-description-${index}`}>{paragraph}</p>
                      ))}
                    </>
                  )}
                  <div className="area-guide-actions">
                    <Link className="text-button" href={`/omrader/${region}/${areaProfileSlug(profile)}`}>
                      Les mer om {profile.name} <ArrowRight size={16} />
                    </Link>
                    <a className="text-button area-property-link" href={`/eiendommer?region=${region}&area=${encodeURIComponent(profile.name)}`}>
                      <MapPin size={17} /> Se boliger i {profile.name}
                    </a>
                    {!isNorth && book && (
                      <a className="text-button area-book-link" href={bookUrl(book.slug, "region_profile")} target="_blank" rel="noopener noreferrer">
                        <BookOpen size={16} /> Les områdeboken om {profile.name}
                      </a>
                    )}
                  </div>
                </section>
              </article>
            );
          })}
        </section>
      )}

      <section className="section">
        <div className="section-heading" style={isNorth ? { textAlign: "left", alignItems: "flex-start", marginInline: 0 } : undefined}>
          <p className="eyebrow">Aktuelle boliger</p>
          <h2>{isNorth ? "Boliger til salgs på Costa Blanca Nord" : `Utvalgte nybygg i ${selected.label}`}</h2>
        </div>
        <div className="property-grid">
          {regionProperties.slice(0, 6).map((property, index) => (
            <PropertyCard key={property.id || property.ref || index} property={property} />
          ))}
        </div>
        <div className="center-action" style={isNorth ? { justifyContent: "flex-start", textAlign: "left" } : undefined}>
          <Link className="text-button" href={`/eiendommer?region=${region}`}>
            Se alle boliger i {selected.label} <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {region === "innlandet" && (
        <section className="section book-band">
          <div className="book-band-body">
            <p className="eyebrow">
              <BookOpen size={16} /> Fra forfatteren
            </p>
            <h2>«{generalGuideBook.title}»</h2>
            <p>{generalGuideBook.blurb}</p>
            <p>Hele boken finner du som videre lesning nederst på siden.</p>
          </div>
        </section>
      )}

      {regionFaqItems.length > 0 && (
        <section className="section proof-section">
          <div className="section-heading">
            <p className="eyebrow">Vanlige spørsmål</p>
            <h2>{selected.label} – spørsmål og svar</h2>
          </div>
          <div className="faq-accordion region-faq-accordion">
            {regionFaqItems.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {isNorth ? <NorthClosing /> : <MeetFreddy />}

      {!isNorth && (regionBooks.length > 0 || region === "innlandet") && (
        <section className="book-showcase region-book-links-end">
          <div className="book-showcase-inner">
            <div className="book-showcase-heading">
              <p className="eyebrow">
                <BookOpen size={16} /> Videre lesning · helt til slutt
              </p>
              <h2>Vil du lese hele guiden?</h2>
              <p>
                Du har nå fått områdeinnholdet på Zen Eco Homes. Her, helt nederst, kan du gå videre til hele boken dersom du ønsker mer dybde.
              </p>
            </div>
            <div className="book-grid">
              {region === "innlandet" && (
                <a
                  className="book-card"
                  href={bookUrl(generalGuideBook.slug, "region_showcase")}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="book-cover-wrap">
                    <Image src={generalGuideBook.cover} alt={`Bokomslag: ${generalGuideBook.title}`} fill sizes="(max-width: 900px) 88vw, 330px" />
                  </div>
                  <div className="book-card-body">
                    <span><BookOpen size={14} /> Costa Blanca</span>
                    <h3>{generalGuideBook.title}</h3>
                    <p>{generalGuideBook.blurb}</p>
                    <strong>Les hele boken på books.freddybremseth.com</strong>
                  </div>
                </a>
              )}
              {regionBooks.map((book) => (
                <a
                  className="book-card"
                  href={bookUrl(book.slug, "region_showcase")}
                  target="_blank"
                  rel="noopener noreferrer"
                  key={book.slug}
                >
                  <div className="book-cover-wrap">
                    <Image src={book.cover} alt={`Bokomslag: ${book.title}`} fill sizes="(max-width: 900px) 88vw, 330px" />
                  </div>
                  <div className="book-card-body">
                    <span>
                      <BookOpen size={14} /> {book.town}
                    </span>
                    <h3>{book.title}</h3>
                    <p>{book.blurb}</p>
                    <strong>Les hele guiden på books.freddybremseth.com</strong>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {!isNorth && <section className="section book-band">
        <div className="book-band-body">
          <p className="eyebrow"><BookOpen size={16} /> Leserundersøkelse</p>
          <h2>Hva bør en praktisk boligkjøperguide inneholde?</h2>
          <p>Freddy Bremseth vurderer en ny bok om boligkjøp i Spania, med dokumentkontroll og sjekklister. Hjelp oss å vurdere interessen før boken utvikles. Undersøkelsen er på engelsk og innebærer ingen bestilling eller betaling.</p>
          <a className="text-button" href="https://books.freddybremseth.com/market-test?source=zenecohomes" target="_blank" rel="noopener noreferrer">Se bokideen og foreslått pris <ArrowRight size={16} /></a>
        </div>
      </section>}

      <Footer />
    </main>
  );
}


const northTextStyle = { textAlign: "left", maxWidth: "80ch", marginInline: 0 } as const;
const northSectionStyle = { textAlign: "left" } as const;
const northLinkStyle = { textDecoration: "underline", textUnderlineOffset: "3px" } as const;

function northTownSummary(name: string, fallback: string) {
  const summaries: Record<string, string> = {
    altea: "Altea er kjent for gamlebyen med hvitkalkede hus og utsikt over Middelhavet. Boligområdene strekker seg fra strandpromenaden til åssidene.",
    albir: "Albir har en strandpromenade og et etablert internasjonalt bomiljø. Det er kort vei til naturparken Serra Gelada.",
    benidorm: "Benidorm har et urbant helårsliv med høyhus, lange sandstrender og et omfattende servicetilbud.",
    calpe: "Calpe kombinerer sandstrender og boligområder rundt den karakteristiske klippen Peñón de Ifach.",
    finestrat: "Finestrat omfatter både en tradisjonell landsby ved Puig Campana og nyere boligområder nær Benidorm.",
    polop: "Polop ligger i fjellandskapet innenfor kysten, med en historisk landsbykjerne og nyere villaområder.",
    moraira: "Moraira har en mindre kystbykjerne med marina, badebukter og villaområder.",
    javea: "Jávea har en historisk gamleby, et havneområde og sandstranden Arenal, med ulike bomiljøer mellom dem.",
    denia: "Dénia er en etablert havneby med et variert servicetilbud og strender nord og sør for sentrum.",
    "la nucia": "La Nucía ligger innenfor kysten og har etablerte boligområder og idrettsanlegg.",
    "alfaz del pi": "Alfaz del Pi har et etablert skandinavisk miljø og ligger nær kysten ved Albir.",
    villajoyosa: "Villajoyosa er kjent for fargerike hus langs strandpromenaden og en historisk bykjerne.",
    "el campello": "El Campello har strandnære boligområder og TRAM-forbindelse mot Alicante og Benidorm.",
  };
  const key = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  return summaries[key] || (fallback.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [fallback]).slice(0, 2).join(" ").trim();
}

function NorthOverview() {
  return <section className="section" style={northSectionStyle}>
    <div style={northTextStyle}>
      <nav aria-label="Brødsmuler"><Link href="/" style={northLinkStyle}>Forside</Link>{" › "}<Link href="/omrader" style={northLinkStyle}>Områder</Link>{" › "}<span aria-current="page">Costa Blanca Nord</span></nav>
      <h2>Hvordan er det på Costa Blanca Nord?</h2>
      <p>Costa Blanca Nord har et mildt middelhavsklima og et variert tilbud for både fastboende og ferieboligeiere. Regionen rommer alt fra det urbane bylivet i Benidorm til mindre kystsamfunn som Moraira og tradisjonelle spanske landsbyer i fjellområdene.</p>
      <p>Flere av byene har etablerte internasjonale miljøer og et godt servicetilbud året rundt.</p>
      <h3>Natur og beliggenhet</h3>
      <p>Alicante markerer den sørlige inngangen til Costa Blanca Nord, mens Benidorm og Dénia er blant de større byene lenger nord. Mellom disse ligger mindre kystsamfunn og fjellandsbyer, omgitt av appelsinlunder, mandeltrær og vinmarker.</p>
      <p>Blant regionens mest kjente landemerker er fjellet Puig Campana ved Finestrat, naturparken Serra Gelada mellom Albir og Benidorm og den karakteristiske klippen Peñón de Ifach i Calpe. De korte avstandene mellom kysten og fjellområdene gir gode muligheter for et aktivt friluftsliv året rundt.</p>
      <h3>Helårsliv og bomiljø</h3>
      <p>Costa Blanca Nord har flere etablerte lokalsamfunn som ikke utelukkende er avhengige av sommerturismen. Det gjør regionen godt egnet for lengre opphold og permanent bosetting.</p>
      <p>For nordmenn som vurderer å bosette seg her, er det særlig verdt å merke seg følgende:</p>
      <ul style={{ listStyle: "disc", paddingLeft: "1.5rem" }}>
        <li><strong>Skandinaviske miljøer:</strong> Alfaz del Pi og Albir har etablerte miljøer for nordmenn og skandinavere.</li>
        <li><strong>Skolegang:</strong> I Albir finnes det en norsk, privat grunnskole med plass til opptil 60 elever. Det er også internasjonale og spanske skoler i området.</li>
        <li><strong>Helsetjenester:</strong> Det finnes offentlige og private helsetilbud i flere av de større byene.</li>
        <li><strong>Fritidstilbud:</strong> Golfbaner, padelanlegg, turstier og idrettsklubber gir aktivitetsmuligheter gjennom hele året.</li>
      </ul>
      <p>Vurderer du å bosette deg her permanent? I vår guide om å <Link href="/guide/flytte-til-spania" style={northLinkStyle}>flytte til Spania</Link> finner du praktiske råd om blant annet skolegang, økonomi og etablering.</p>
      <h3>Transport og tilgjengelighet</h3>
      <p>Costa Blanca Nord betjenes av to internasjonale flyplasser, Alicante-Elche i sør og Valencia i nord. Motorveien AP-7 går gjennom regionen og gir gode forbindelser mellom de større byene.</p>
      <p>Det er også mulig å reise kollektivt langs store deler av kysten. TRAM-nettverket forbinder Alicante med blant annet Villajoyosa, Benidorm, Altea, Calpe og Dénia. I mindre landsbyer og boligområder utenfor bysentrum kan det være en fordel å disponere egen bil.</p>
      <p>Ønsker du å utforske andre deler av Spania? Se alle <Link href="/omrader" style={northLinkStyle}>områdene ZenEcoHomes jobber i</Link>.</p>
    </div>
  </section>;
}

const northPrices = [["Polop",2964],["Finestrat",3324],["Dénia",3410],["Altea",3465],["Calpe",3538],["Benidorm",3845],["Jávea",4177],["Moraira",4455]] as const;
const northComparison = [
  ["Landskap","Fjell, klipper og badebukter","Flatere terreng, saltsjøer og sandstrender","Laguner, strender og fjellområder","Fjell, daler og vinmarker"],
  ["Boligpriser","Generelt høyere i populære kystbyer","Ofte lavere enn i nord","Ofte lavere enn på Costa Blanca Nord","Generelt lavere prisnivå"],
  ["Boligtilbud","Villaer, leiligheter og landsbyhus","Leiligheter, rekkehus og villaer","Nybygg, golfresorter og kystboliger","Eneboliger, fincaer og større tomter"],
  ["Klima","Middelhavsklima med noe mer nedbør","Tørt middelhavsklima","Tørt og varmt middelhavsklima","Større temperaturforskjeller mellom sommer og vinter"],
  ["Kjente steder","Altea, Calpe, Moraira og Jávea","Torrevieja, Guardamar og Orihuela Costa","Los Alcázares, La Manga og San Pedro del Pinatar","Pinoso, Aspe, Novelda og Hondón de las Nieves"],
  ["Flyplasser","Alicante og Valencia","Alicante og Murcia","Murcia og Alicante","Alicante og Murcia, avhengig av beliggenhet"],
];
const northCell = { padding: "0.85rem", borderBottom: "1px solid #d5dadd", textAlign: "left", verticalAlign: "top" } as const;
const northTable = { width: "100%", borderCollapse: "collapse", textAlign: "left" } as const;
const euro = (value: number) => value.toLocaleString("nb-NO") + " €";

function NorthClosing() {
  return <>
    <section className="section" style={northSectionStyle}>
      <div style={northTextStyle}>
        <h2>Hvor mye koster boliger på Costa Blanca Nord?</h2>
        <p>Boligprisene på Costa Blanca Nord varierer betydelig mellom de ulike områdene. I november 2026 lå kvadratmeterprisene på mellom rundt 3 000 og 4 500 euro i flere av regionens populære boligområder.</p>
        <p>Moraira og Jávea ligger i det øvre prissjiktet, mens Polop og Finestrat har et lavere prisnivå.</p>
        <p>Beliggenhet, boligtype, byggeår, standard og nærhet til sjøen har stor betydning for hva du må betale. Tabellen viser forskjellene i kvadratmeterpris mellom utvalgte områder.</p>
      </div>
      <div role="region" aria-label="Boligpriser november 2026" tabIndex={0} style={{ overflowX: "auto" }}>
        <table style={{ ...northTable, minWidth: "420px" }}>
          <thead><tr>{["Område","Pris per m²","Priseksempel 100 m²"].map(label => <th key={label} scope="col" style={northCell}>{label}</th>)}</tr></thead>
          <tbody>{northPrices.map(([name, price]) => <tr key={name}><th scope="row" style={northCell}>{name}</th><td style={northCell}>{euro(price)}</td><td style={northCell}>{euro(price * 100)}</td></tr>)}</tbody>
        </table>
      </div>
      <p style={{ ...northTextStyle, fontSize: "0.875rem", fontStyle: "italic" }}>Kilde: <a href="https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/venta/comunitat-valenciana/alicante/" rel="nofollow" style={northLinkStyle}>Idealista – boligprisstatistikk for Alicante-provinsen</a>, november 2026. Tallene viser annonserte kvadratmeterpriser, ikke faktiske salgspriser. Priseksemplene inkluderer ikke kjøpsomkostninger.</p>
      <p style={northTextStyle}>Husk at det også påløper skatter og andre kjøpsomkostninger utover selve boligprisen. I vår guide til å <Link href="/guide/kjope-bolig-i-spania" style={northLinkStyle}>kjøpe bolig i Spania</Link> kan du lese mer om hvilke kostnader du må ta høyde for, og hvordan kjøpsprosessen foregår.</p>
    </section>
    <section className="section" style={northSectionStyle}>
      <div style={northTextStyle}>
        <h2>Costa Blanca Nord sammenlignet med andre regioner</h2>
        <p>Costa Blanca Nord skiller seg fra de sørligere kystområdene med sitt kuperte landskap og generelt høyere boligpriser i populære kystbyer. Costa Blanca Sør og Costa Cálida har et bredt utvalg av boliger i lavere prisklasser, mens innlandet gir gode muligheter for større eiendommer og romslige tomter.</p>
      </div>
      <div role="region" aria-label="Sammenligning av regioner" tabIndex={0} style={{ overflowX: "auto" }}>
        <table style={{ ...northTable, minWidth: "800px" }}>
          <thead><tr><th scope="col" style={northCell}>Kriterium</th><th scope="col" style={northCell}>Costa Blanca Nord</th><th scope="col" style={northCell}><Link href="/omrader/costa-blanca-sor" style={northLinkStyle}>Costa Blanca Sør</Link></th><th scope="col" style={northCell}><Link href="/omrader/costa-calida" style={northLinkStyle}>Costa Cálida</Link></th><th scope="col" style={northCell}><Link href="/omrader/innlandet" style={northLinkStyle}>Innlandet</Link></th></tr></thead>
          <tbody>{northComparison.map(([criterion, ...values]) => <tr key={criterion}><th scope="row" style={northCell}>{criterion}</th>{values.map((value, index) => <td key={index} style={northCell}>{value}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p style={northTextStyle}>Er du usikker på hvor i Spania du ønsker å kjøpe bolig? I vår <Link href="/guide/omradeguide-eiendomskjop-i-spania" style={northLinkStyle}>områdeguide for eiendomskjøp i Spania</Link> kan du sammenligne flere regioner og få et bedre grunnlag for å velge område.</p>
    </section>
    <section className="section" style={northSectionStyle}>
      <div style={northTextStyle}>
        <h2>Opplev Costa Blanca Nord på visningsreise med ZenEcoHomes</h2>
        <p>På en visningstur med ZenEcoHomes får du se aktuelle boliger og bli kjent med områdene rundt dem. Vi tilpasser turen etter dine ønsker, boligpreferanser og budsjett, slik at du får et godt grunnlag for å vurdere både boligen og Costa Blanca Nord som helhet.</p>
        <Link className="contact-button" href="/visningstur">Bestill visningstur i Spania <ArrowRight size={18} /></Link>
      </div>
    </section>
    <section className="section" style={northSectionStyle}>
      <div style={northTextStyle}>
        <h2>Med ZenEcoHomes får du lokal ekspertise</h2>
        <p>Vår rådgiver Freddy er selv bosatt i Benidorm og kjenner Costa Blanca Nord fra et lokalt perspektiv. Det gir oss innsikt i langt mer enn selve boligmarkedet, blant annet hvordan de ulike byene fungerer utenfor turistsesongen, og hvilke boligområder som egner seg for barnefamilier, pensjonister og ferieboligeiere.</p>
        <p>Denne lokalkunnskapen bruker vi aktivt når vi hjelper deg med å finne en bolig og et område som passer din livssituasjon. Vi følger deg gjennom hele <Link href="/kjopsprosessen" style={northLinkStyle}>kjøpsprosessen</Link>, fra de første samtalene til overtakelse av boligen.</p>
        <div className="portal-actions" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
          <Link className="contact-button" href="/om-oss">Bli bedre kjent med teamet bak ZenEcoHomes <ArrowRight size={18} /></Link>
          <Link className="text-button" href="/informasjonsmote">Meld deg på digitalt informasjonsmøte <ArrowRight size={18} /></Link>
        </div>
      </div>
    </section>
  </>;
}
