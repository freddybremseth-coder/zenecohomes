import { ResilientImage, ResilientNativeImage } from "@/components/ResilientImage";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CalendarDays, Clock } from "lucide-react";
import type { Article, ArticleTable } from "@/lib/content";
import { withArticleAttribution } from "@/lib/article-attribution";
import { MortgageCalculator } from "@/components/MortgageCalculator";
import { PurchaseBudgetCalculator } from "@/components/PurchaseBudgetCalculator";
import { MarketBudgetComparison } from "@/components/MarketBudgetComparison";
import { CorporateHomeCalculator } from "@/components/CorporateHomeCalculator";
import { CorporateBoardCalculator } from "@/components/CorporateBoardCalculator";
import { allArticles, articleBasePath, articlePath, articleSilo, SILO_META } from "@/lib/magazine";

export function renderInlineContent(content: string) {
  return content.split(/(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g).map((part, index) => {
    const linkMatch = part.match(/^\[\[([^|]+)\|([^\]]+)\]\]$/);
    if (linkMatch) {
      const href = linkMatch[2].replace(/\\([/:.])/g, "$1");
      return /^https?:\/\//i.test(href)
        ? <a key={index} href={href} target="_blank" rel="noopener noreferrer">{linkMatch[1]}</a>
        : <Link key={index} href={href}>{linkMatch[1]}</Link>;
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function CostArticleTable({ table, highlightTotals = false }: { table: ArticleTable; highlightTotals?: boolean }) {
  const isTotal = (label: string) => highlightTotals && (
    label === "Sum årlige kostnader" || label === "Sum årsbudsjett inkl. vedlikeholdsreserve"
  );
  return (
    <div className="article-table-wrap">
      <div className="article-table-scroll">
        <table className="article-table">
          <thead><tr>{table.headers.map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead>
          <tbody>{table.rows.map((row, ri) => (
            <tr key={ri} style={isTotal(row[0]) ? { backgroundColor: "#fff2cf", fontWeight: 700 } : undefined}>
              {row.map((cell, ci) => (
                <td key={ci} style={isTotal(row[0]) ? { backgroundColor: "#fff2cf", fontWeight: 700 } : undefined}>{cell}</td>
              ))}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="article-table-cards">
        {table.rows.map((row, ri) => (
          <dl className="article-table-card" key={ri} style={isTotal(row[0]) ? { backgroundColor: "#fff2cf", fontWeight: 700 } : undefined}>
            {row.map((cell, ci) => (
              <div className="article-table-card-field" key={ci}>
                <dt>{table.headers[ci] ?? `Kolonne ${ci + 1}`}</dt>
                <dd>{cell}</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
      {table.caption && <p className="article-table-caption">{table.caption}</p>}
    </div>
  );
}

const BASE = "https://www.zenecohomes.com";

const RETIRED_ARTICLE_SLUGS = new Set(["kjopsprosess-bolig-i-spania"]);

const RELATED_GUIDE_SLUGS: Record<string, string[]> = {
  "omradeguide-eiendomskjop-i-spania": [
    "nybygg-finestrat-omradeguide",
    "innlandet-finca-olivengard-spania",
  ],
  "guide-tomtekjop-bygging-i-spania": [
    "innlandet-finca-olivengard-spania",
    "juridiske-fallgruver-boligkjop-spania",
    "omradeguide-eiendomskjop-i-spania",
  ],
  "kjop-bolig-i-spania-na-eller-vente": [
    "omradeguide-eiendomskjop-i-spania",
    "finansiere-bolig-i-spania",
    "juridiske-fallgruver-boligkjop-spania",
  ],
  "finansiere-bolig-i-spania": [
    "boliglan-spansk-bank-nordmenn",
    "spansk-bankkonto-valutaveksling",
  ],
  "omkostninger-nybygg-spania": [
    "lopende-kostnader-eie-bolig-spania",
    "bankgaranti-nybygg-spania",
    "finansiere-bolig-i-spania",
  ],
  "bankgaranti-nybygg-spania": [
    "omkostninger-nybygg-spania",
    "juridiske-fallgruver-boligkjop-spania",
    "finansiere-bolig-i-spania",
  ],
  "nybygg-finestrat-omradeguide": [
    "omradeguide-eiendomskjop-i-spania",
    "bankgaranti-nybygg-spania",
    "omkostninger-nybygg-spania",
  ],
  "utleie-inntektspotensial-bolig-spania": [
    "lopende-kostnader-eie-bolig-spania",
    "omradeguide-eiendomskjop-i-spania",
    "skatt-ved-salg-bolig-spania",
  ],
  "lopende-kostnader-eie-bolig-spania": [
    "omkostninger-nybygg-spania",
    "utleie-inntektspotensial-bolig-spania",
  ],
  "innlandet-finca-olivengard-spania": [
    "guide-tomtekjop-bygging-i-spania",
    "omradeguide-eiendomskjop-i-spania",
    "juridiske-fallgruver-boligkjop-spania",
  ],
  "energieffektive-nybygg-spania": [
    "bankgaranti-nybygg-spania",
    "omkostninger-nybygg-spania",
    "omradeguide-eiendomskjop-i-spania",
  ],
  "juridiske-fallgruver-boligkjop-spania": [
    "finansiere-bolig-i-spania",
    "guide-tomtekjop-bygging-i-spania",
    "boliglan-spansk-bank-nordmenn",
  ],
  "skatt-ved-salg-bolig-spania": [
    "arv-gaveskatt-bolig-spania",
    "lopende-kostnader-eie-bolig-spania",
    "finansiere-bolig-i-spania",
  ],
  "arv-gaveskatt-bolig-spania": [
    "skatt-ved-salg-bolig-spania",
    "lopende-kostnader-eie-bolig-spania",
    "juridiske-fallgruver-boligkjop-spania",
  ],
  "nie-skattenummer-spania": [
    "finansiere-bolig-i-spania",
    "spansk-bankkonto-valutaveksling",
    "juridiske-fallgruver-boligkjop-spania",
  ],
  "spansk-bankkonto-valutaveksling": [
    "finansiere-bolig-i-spania",
    "boliglan-spansk-bank-nordmenn",
    "nie-skattenummer-spania",
  ],
  "boliglan-spansk-bank-nordmenn": [
    "finansiere-bolig-i-spania",
    "spansk-bankkonto-valutaveksling",
    "omkostninger-nybygg-spania",
  ],
};

const RELATED_MAGAZINE_SLUGS: Record<string, string[]> = {
  "finestrat-eller-polop-bolig-livsstil": ["bo-costa-blanca-uten-bil-beste-omrader", "havutsikt-eller-gangavstand-costa-blanca", "costa-blanca-barnefamilier-skole-hverdag"],
  "bo-costa-blanca-uten-bil-beste-omrader": ["havutsikt-eller-gangavstand-costa-blanca", "finestrat-eller-polop-bolig-livsstil", "costa-blanca-barnefamilier-skole-hverdag"],
  "havutsikt-eller-gangavstand-costa-blanca": ["bo-costa-blanca-uten-bil-beste-omrader", "finestrat-eller-polop-bolig-livsstil", "fast-bosetting-eller-feriebolig-spania"],
  "costa-blanca-barnefamilier-skole-hverdag": ["bo-costa-blanca-uten-bil-beste-omrader", "fast-bosetting-eller-feriebolig-spania", "finestrat-eller-polop-bolig-livsstil"],
  "fast-bosetting-eller-feriebolig-spania": ["costa-blanca-barnefamilier-skole-hverdag", "bo-costa-blanca-uten-bil-beste-omrader", "hva-koster-feriebolig-spania-i-aret"],
  "nybygg-under-oppforing-eller-innflyttingsklar-spania": ["hva-inngar-i-prisen-nybygg-spania", "feil-mangler-nybygg-spania-reklamasjon", "etter-boligkjop-spania-skjote-strom-vann-avgifter"],
  "hva-inngar-i-prisen-nybygg-spania": ["nybygg-under-oppforing-eller-innflyttingsklar-spania", "feil-mangler-nybygg-spania-reklamasjon", "hva-koster-feriebolig-spania-i-aret"],
  "feil-mangler-nybygg-spania-reklamasjon": ["nybygg-under-oppforing-eller-innflyttingsklar-spania", "etter-boligkjop-spania-skjote-strom-vann-avgifter", "hva-inngar-i-prisen-nybygg-spania"],
  "etter-boligkjop-spania-skjote-strom-vann-avgifter": ["feil-mangler-nybygg-spania-reklamasjon", "hva-koster-feriebolig-spania-i-aret", "fast-bosetting-eller-feriebolig-spania"],
  "hva-koster-feriebolig-spania-i-aret": ["etter-boligkjop-spania-skjote-strom-vann-avgifter", "fast-bosetting-eller-feriebolig-spania", "hva-inngar-i-prisen-nybygg-spania"],
};

type ContextualLink = { label: string; href: string };
type ContextualLinkRule = { headingIncludes: string; links: ContextualLink[] };

/**
 * Kontekstuelle internlenker for guide-siloen.
 * De ligger i selve relevante avsnittet, ikke bare i en generell "relatert"-boks,
 * slik at både leseren og søkemotoren får et tydelig tematisk forhold mellom sidene.
 */
const CONTEXTUAL_GUIDE_LINKS: Record<string, ContextualLinkRule[]> = {
  "omradeguide-eiendomskjop-i-spania": [
    {
      headingIncludes: "Costa Blanca",
      links: [
        { label: "Sammenlign alle områder på Costa Blanca", href: "/omrader" },
        { label: "Costa Blanca Nord", href: "/omrader/costa-blanca-nord" },
        { label: "Costa Blanca Sør", href: "/omrader/costa-blanca-sor" },
      ],
    },
  ],
  "guide-tomtekjop-bygging-i-spania": [
    {
      headingIncludes: "Regulering, vann, strøm",
      links: [
        { label: "Tomter i innlandet", href: "/omrader/innlandet/tomter" },
        { label: "Innlandsområdene", href: "/omrader/innlandet" },
      ],
    },
    {
      headingIncludes: "due diligence",
      links: [
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
  ],
  "finansiere-bolig-i-spania": [
    {
      headingIncludes: "Lån i norsk bank med pant i bolig i Spania",
      links: [
        { label: "Spansk bankkonto og dokumentasjon ved oppgjøret", href: "/guide/spansk-bankkonto-valutaveksling" },
      ],
    },
  ],
  "omkostninger-nybygg-spania": [
    {
      headingIncludes: "Rask oversikt",
      links: [
        { label: "Løpende kostnader ved å eie bolig i Spania", href: "/guide/lopende-kostnader-eie-bolig-spania" },
      ],
    },
    {
      headingIncludes: "Juridisk bistand",
      links: [
        { label: "Bankgaranti ved nybygg", href: "/guide/nybygg-i-spania" },
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
    {
      headingIncludes: "spansk boliglån",
      links: [
        { label: "Boliglån i Spania", href: "/guide/boliglan-spansk-bank-nordmenn" },
      ],
    },
  ],
  "bankgaranti-nybygg-spania": [
    {
      headingIncludes: "Hva er garantien",
      links: [
        { label: "Komplett guide til nybygg i Spania", href: "/guide/nybygg-i-spania" },
      ],
    },
    {
      headingIncludes: "Hva du må sjekke",
      links: [
        { label: "Omkostninger ved kjøp av nybygg", href: "/guide/nybygg-i-spania" },
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
  ],
  "lopende-kostnader-eie-bolig-spania": [
    {
      headingIncludes: "Hva koster det å eie bolig i Spania?",
      links: [
        { label: "Omkostninger ved selve kjøpet av nybygg", href: "/guide/nybygg-i-spania" },
      ],
    },
  ],
  "juridiske-fallgruver-boligkjop-spania": [
    {
      headingIncludes: "De viktigste dokumentene",
      links: [
        { label: "Registro de la Propiedad: bestill og forstå nota simple", href: "https://sede.registradores.org/site/propiedad" },
        { label: "Spanske myndigheter: dokumentkontroll før boligkjøp", href: "https://administracion.gob.es/pag_Home/Tu-espacio-europeo/derechos-obligaciones/ciudadanos/residencia/compraventa-bienes-inmuebles/notarias-registros-propiedad.html" },
      ],
    },
    {
      headingIncludes: "Fallgruve 2",
      links: [
        { label: "BOE: sameiegjeld og Ley de Propiedad Horizontal", href: "https://www.boe.es/buscar/act.php?id=BOE-A-1960-10906" },
      ],
    },
    {
      headingIncludes: "Fallgruve 3",
      links: [
        { label: "Hva du må kontrollere ved tomt og bygging", href: "/guide/guide-tomtekjop-bygging-i-spania" },
      ],
    },
    {
      headingIncludes: "Fallgruve 4",
      links: [
        { label: "Alicante kommune: habitabilidad og segunda ocupación", href: "https://www.alicante.es/es/tramites/declaracion-habitabilidad-y-segunda-ocupacion-viviendas-y-autorizaciones-locales-usos-o" },
      ],
    },
    {
      headingIncludes: "Fallgruve 5",
      links: [
        { label: "Utleie av bolig i Spania – regler og økonomi", href: "/guide/utleie-inntektspotensial-bolig-spania" },
      ],
    },
    {
      headingIncludes: "Fallgruve 6",
      links: [
        { label: "BOE: Código Civil og reglene om arras", href: "https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763" },
        { label: "Slik foregår den komplette kjøpsprosessen", href: "/guide/kjope-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Fallgruve 7",
      links: [
        { label: "Nybygg i Spania – betalingsplan og garantier", href: "/guide/nybygg-i-spania" },
        { label: "BOE: lovgrunnlaget for sikring av forskuddsbetaling", href: "https://www.boe.es/buscar/act.php?id=BOE-A-2015-7897" },
      ],
    },
    {
      headingIncludes: "Fallgruve 8",
      links: [
        { label: "Guide til tomtekjøp og bygging i Spania", href: "/guide/guide-tomtekjop-bygging-i-spania" },
      ],
    },
    {
      headingIncludes: "Hvem gjør hva",
      links: [
        { label: "Slik hjelper vi deg gjennom boligkjøpet", href: "/kjopsprosessen" },
        { label: "Finansiering og forbehold før kjøpet", href: "/guide/finansiere-bolig-i-spania" },
      ],
    },
  ],
  "nie-skattenummer-spania": [
    {
      headingIncludes: "Hva er NIE-nummer",
      links: [
        { label: "Finansiere bolig i Spania – lån og egenkapital", href: "/guide/finansiere-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Hvordan få NIE-nummer",
      links: [
        { label: "Spansk bankkonto og valutaveksling", href: "/guide/spansk-bankkonto-valutaveksling" },
      ],
    },
  ],
  "spansk-bankkonto-valutaveksling": [
    {
      headingIncludes: "Hvorfor mange bruker",
      links: [
        { label: "Finansiere bolig i Spania – lån og egenkapital", href: "/guide/finansiere-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Valutaveksling",
      links: [
        { label: "Boliglån i Spania", href: "/guide/boliglan-spansk-bank-nordmenn" },
      ],
    },
  ],
  "boliglan-spansk-bank-nordmenn": [
    {
      headingIncludes: "Kan nordmenn få boliglån",
      links: [
        { label: "Finansiere bolig i Spania – lån og egenkapital", href: "/guide/finansiere-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Hvilken dokumentasjon",
      links: [
        { label: "NIE i Spania – steg for steg", href: "/guide/nie-skattenummer-spania" },
      ],
    },
    {
      headingIncludes: "Slik søker du om boliglån",
      links: [
        { label: "Finansiere bolig i Spania – lån og egenkapital", href: "/guide/finansiere-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Kalkulator",
      links: [
        { label: "Omkostninger ved kjøp av nybygg", href: "/guide/nybygg-i-spania" },
      ],
    },
    {
      headingIncludes: "Mine råd til norske lånesøkere",
      links: [
        { label: "Kjøpe bolig i Spania – komplett guide", href: "/guide/kjope-bolig-i-spania" },
      ],
    },
  ],
  "energieffektive-nybygg-spania": [
    {
      headingIncludes: "Energiklasse",
      links: [
        { label: "Komplett guide til nybygg i Spania", href: "/guide/nybygg-i-spania" },
      ],
    },
  ],
  "utleie-inntektspotensial-bolig-spania": [
    {
      headingIncludes: "Eksempel: fra brutto leieinntekt",
      links: [
        { label: "Løpende kostnader ved å eie bolig i Spania", href: "/guide/lopende-kostnader-eie-bolig-spania" },
      ],
    },
  ],
  "nybygg-finestrat-omradeguide": [
    {
      headingIncludes: "Hvorfor vurdere Finestrat",
      links: [
        { label: "Områdeguide for Finestrat", href: "/omrader/costa-blanca-nord/finestrat" },
        { label: "Se boliger i Finestrat", href: "/eiendommer?region=costa-blanca-nord&area=Finestrat" },
      ],
    },
    {
      headingIncludes: "Pris og hva som er inkludert",
      links: [
        { label: "Omkostninger ved kjøp av nybygg", href: "/guide/nybygg-i-spania" },
      ],
    },
  ],
  "innlandet-finca-olivengard-spania": [
    {
      headingIncludes: "Hvorfor velge innlandet",
      links: [
        { label: "Utforsk innlandsområdene", href: "/omrader/innlandet" },
      ],
    },
    {
      headingIncludes: "Dette må sjekkes ved tomt og finca",
      links: [
        { label: "Se tomter i innlandet", href: "/omrader/innlandet/tomter" },
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
  ],
  "skatt-ved-salg-bolig-spania": [
    {
      headingIncludes: "Tenk på et framtidig salg",
      links: [
        { label: "Løpende kostnader ved å eie bolig i Spania", href: "/guide/lopende-kostnader-eie-bolig-spania" },
        { label: "Arv og gaveskatt for bolig i Spania", href: "/guide/arv-gaveskatt-bolig-spania" },
      ],
    },
  ],
  "arv-gaveskatt-bolig-spania": [
    {
      headingIncludes: "Testament og grensekryssende arv",
      links: [
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
    {
      headingIncludes: "Planlegg i tide",
      links: [
        { label: "Skatt ved salg av bolig i Spania", href: "/guide/skatt-ved-salg-bolig-spania" },
      ],
    },
  ],
};

const CONTEXTUAL_CORPORATE_LINKS: Record<string, ContextualLinkRule[]> = {
  "hva-er-en-bedriftshytte-i-spania": [
    {
      headingIncludes: "skattefri for ansatte",
      links: [
        { label: "Skatteetaten: gjeldende regler om rimelige velferdstiltak", href: "https://www.skatteetaten.no/rettskilder/type/handboker/skatte-abc/gjeldende/v-4-velferdstiltak/V-4.002/V-4.008/" },
        { label: "Les mer om ansatte og bedriftseid bolig", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "10-personersregelen",
      links: [
        { label: "Skatteetaten: bedriftshytte", href: "https://www.skatteetaten.no/rettskilder/type/handboker/skatte-abc/gjeldende/v-4-velferdstiltak/" },
        { label: "Hvor mange kan dele en bedriftshytte?", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Reisen til bedriftshytten",
      links: [
        { label: "Ansatte og bruk av firmabolig i Spania", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "norsk selskap kjøpe",
      links: [
        { label: "Kjøp av bolig gjennom selskap i Spania", href: "/bedriftshytte-spania/kjop-av-bolig-gjennom-selskap-i-spania" },
        { label: "Spanske skattemyndigheter: NIF for juridiske personer", href: "https://sede.agenciatributaria.gob.es/Sede/en_gb/censos-nif-domicilio-fiscal/solicitar-nif/nif-persona-juridica-entidad.html" },
      ],
    },
    {
      headingIncludes: "booking og likebehandling",
      links: [
        { label: "Slik lager dere et rettferdig bookingsystem", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Hva koster",
      links: [
        { label: "Bedriftshytte mot hotell og leie", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
        { label: "Årsbudsjett for bedriftshytte i Spania", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
      ],
    },
    {
      headingIncludes: "type bolig",
      links: [
        { label: "Hvilken bolig passer som bedriftshytte?", href: "/bedriftshytte-spania/hvilken-bolig-passer-som-bedriftshytte" },
        { label: "Bedriftsvilla eller ansattleilighet?", href: "/bedriftshytte-spania/hvilken-bolig-passer-som-bedriftshytte" },
      ],
    },
    {
      headingIncludes: "Drift fra Norge",
      links: [
        { label: "Drifte bedriftshytte i Spania fra Norge", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
        { label: "Vedlikehold, nøkkelhold og rengjøring", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
      ],
    },
    {
      headingIncludes: "styrevedtak",
      links: [
        { label: "Slik presenterer du bedriftshytte for styret", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
        { label: "Beslutningsnotat – mal og innhold", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
      ],
    },
  ],
  "bedriftshytte-mot-hotell-og-leie": [
    {
      headingIncludes: "Sammenlign samme behov",
      links: [
        { label: "Fem bruksmodeller for firmabolig", href: "/bedriftshytte-spania/fem-mater-bedrifter-kan-bruke-bolig-costa-blanca" },
        { label: "Årsbudsjett for bedriftshytte", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
      ],
    },
    {
      headingIncludes: "Hva koster eierskap",
      links: [
        { label: "Årsbudsjett for bedriftshytte i Spania", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
        { label: "Drift, keyholding og vedlikehold", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
      ],
    },
    {
      headingIncludes: "Ferieuker for ansatte",
      links: [
        { label: "Kan ansatte bruke bedriftseid bolig i Spania?", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Drift kan være",
      links: [
        { label: "Zen Eco Homes Care – keyholding og lokal drift", href: "https://care.zenecohomes.com" },
        { label: "Komplett guide til drift av bedriftshytte", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
      ],
    },
    {
      headingIncludes: "presentert sammenligningen for styret",
      links: [
        { label: "Slik presenterer du bedriftshytte for styret", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
        { label: "Beslutningsnotat – mal og innhold", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
      ],
    },
  ],
  "kan-ansatte-bruke-bedriftseid-bolig-i-spania": [
    {
      headingIncludes: "Fire grunnvilkår",
      links: [
        { label: "Skatteetaten: gjeldende Skatte-ABC om velferdstiltak", href: "https://oppslag.rettskilder.skatteetaten.no/rettskilder2/type/handboker/skatte-abc/gjeldende/skatteabc-V-4/skatteabc-V-4.001" },
        { label: "Hva er en bedriftshytte i Spania?", href: "/bedriftshytte-spania/hva-er-en-bedriftshytte-i-spania" },
      ],
    },
    {
      headingIncludes: "10-personersregelen",
      links: [
        { label: "Skatteetaten: bedriftshytte og brukerkrav", href: "https://oppslag.rettskilder.skatteetaten.no/rettskilder2/type/handboker/skatte-abc/gjeldende/skatteabc-V-4/skatteabc-V-4.001" },
        { label: "Hvor mange kan dele en bedriftshytte?", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Likebehandling",
      links: [
        { label: "Slik lager dere et rettferdig bookingsystem", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "Reisen til bedriftshytten",
      links: [
        { label: "Skatteetaten: reisekostnader og velferdstiltak", href: "https://oppslag.rettskilder.skatteetaten.no/rettskilder2/type/handboker/skatte-abc/gjeldende/skatteabc-V-4/skatteabc-V-4.001" },
      ],
    },
    {
      headingIncludes: "Lokal drift",
      links: [
        { label: "Drift, keyholding og rengjøring av bedriftshytte", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
        { label: "Zen Eco Homes Care", href: "https://care.zenecohomes.com" },
      ],
    },
  ],
  "fem-mater-bedrifter-kan-bruke-bolig-costa-blanca": [
    {
      headingIncludes: "1. Bedriftshytte",
      links: [
        { label: "Kan ansatte bruke bedriftseid bolig i Spania?", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
        { label: "Rettferdig bookingsystem for bedriftshytte", href: "/bedriftshytte-spania/kan-ansatte-bruke-bedriftseid-bolig-i-spania" },
      ],
    },
    {
      headingIncludes: "2. Ledersamlinger",
      links: [
        { label: "Firmabolig for ledersamlinger og team", href: "/bedriftshytte-spania/fem-mater-bedrifter-kan-bruke-bolig-costa-blanca" },
        { label: "Bedriftshytte eller hotell?", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
      ],
    },
    {
      headingIncludes: "5. Kombinasjonsmodell",
      links: [
        { label: "Kombinere ansattgode og bedriftsbruk", href: "/bedriftshytte-spania/fem-mater-bedrifter-kan-bruke-bolig-costa-blanca" },
      ],
    },
    {
      headingIncludes: "Driftsmodellen må",
      links: [
        { label: "Drift, keyholding og rengjøring", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
        { label: "Zen Eco Homes Care", href: "https://care.zenecohomes.com" },
      ],
    },
    {
      headingIncludes: "velger styret",
      links: [
        { label: "Slik presenterer du bedriftshytte for styret", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
        { label: "Beslutningsnotat for bedriftshytte", href: "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret" },
      ],
    },
  ],
  "vedlikehold-nokkelhold-og-rengjoring-bedriftshytte": [
    {
      headingIncludes: "Keyholding er mer",
      links: [
        { label: "Zen Eco Homes Care – keyholding og boligtilsyn", href: "https://care.zenecohomes.com" },
        { label: "Drifte bedriftshytte i Spania fra Norge", href: "/bedriftshytte-spania/vedlikehold-nokkelhold-og-rengjoring-bedriftshytte" },
      ],
    },
    {
      headingIncludes: "Før ankomst",
      links: [
        { label: "Se klargjøring og Care-tjenester", href: "https://care.zenecohomes.com" },
      ],
    },
    {
      headingIncludes: "Tilsyn når boligen",
      links: [
        { label: "Zen Eco Homes Care – regelmessig tilsyn", href: "https://care.zenecohomes.com" },
        { label: "Årsbudsjett for bedriftshytte", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
      ],
    },
    {
      headingIncludes: "Uvær og hendelser",
      links: [
        { label: "Care – lokal oppfølging og uværskontroll", href: "https://care.zenecohomes.com" },
      ],
    },
    {
      headingIncludes: "Håndverkere og servicebesøk",
      links: [
        { label: "Care – håndverkeroppfølging og nøkkeltilgang", href: "https://care.zenecohomes.com" },
      ],
    },
    {
      headingIncludes: "Hva bør bedriften budsjettere",
      links: [
        { label: "Årsbudsjett for bedriftshytte i Spania", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
        { label: "Bedriftshytte mot hotell og leie", href: "/bedriftshytte-spania/bedriftshytte-mot-hotell-og-leie" },
      ],
    },
    {
      headingIncludes: "Når Zen Eco Homes Care",
      links: [
        { label: "Gå til care.zenecohomes.com", href: "https://care.zenecohomes.com" },
      ],
    },
  ]
};

const CONTEXTUAL_MAGAZINE_LINKS: Record<string, ContextualLinkRule[]> = {
  "albir-finestrat-villajoyosa-benidorm-hvor-kjope": [
    {
      headingIncludes: "Albir",
      links: [
        { label: "Områdeguide Albir", href: "/omrader/costa-blanca-nord/albir" },
        { label: "Se boliger i Albir", href: "/eiendommer?region=costa-blanca-nord&area=Albir" },
      ],
    },
    {
      headingIncludes: "Finestrat",
      links: [
        { label: "Områdeguide Finestrat", href: "/omrader/costa-blanca-nord/finestrat" },
        { label: "Se boliger i Finestrat", href: "/eiendommer?region=costa-blanca-nord&area=Finestrat" },
      ],
    },
    {
      headingIncludes: "Villajoyosa",
      links: [
        { label: "Se boliger i Villajoyosa", href: "/eiendommer?region=costa-blanca-nord&area=Villajoyosa" },
      ],
    },
    {
      headingIncludes: "Benidorm",
      links: [
        { label: "Se boliger i Benidorm", href: "/eiendommer?region=costa-blanca-nord&area=Benidorm" },
      ],
    },
  ],
  "nybygg-eller-bruktbolig-costa-blanca": [
    {
      headingIncludes: "Nybygg",
      links: [
        { label: "Komplett guide til nybygg i Spania", href: "/guide/nybygg-i-spania" },
        { label: "Se nybygg og moderne boliger", href: "/eiendommer" },
      ],
    },
    {
      headingIncludes: "Bruktbolig",
      links: [
        { label: "Slik kontrollerer du boligkjøpet juridisk", href: "/guide/juridiske-fallgruver-boligkjop-spania" },
      ],
    },
    {
      headingIncludes: "Pris",
      links: [
        { label: "Hva får du for 4, 6, 8 og 10 millioner?", href: "/magasin/hva-far-du-for-4-6-8-10-millioner-costa-blanca" },
      ],
    },
  ],
  "hva-koster-feriebolig-spania-i-aret": [
    {
      headingIncludes: "årsbudsjettet",
      links: [
        { label: "Komplett guide til løpende eierkostnader", href: "/guide/lopende-kostnader-eie-bolig-spania" },
      ],
    },
    {
      headingIncludes: "Villa og leilighet",
      links: [
        { label: "Sammenlign områder og boligtyper", href: "/omrader/costa-blanca-nord" },
      ],
    },
  ],
  "havutsikt-eller-gangavstand-costa-blanca": [
    { headingIncludes: "gangavstand", links: [
      { label: "Sammenlign Albir, Finestrat, Villajoyosa og Benidorm", href: "/magasin/albir-finestrat-villajoyosa-benidorm-hvor-kjope" },
    ]},
    { headingIncludes: "Videresalg", links: [
      { label: "Slik velger du en bolig som blir lettere å selge", href: "/magasin/bolig-som-er-lett-a-selge-igjen-spania" },
    ]},
  ],
  "leilighet-eller-villa-costa-blanca": [
    { headingIncludes: "står boligen tom", links: [
      { label: "Slik lager du et realistisk årsbudsjett", href: "/magasin/hva-koster-feriebolig-spania-i-aret" },
    ]},
    { headingIncludes: "området", links: [
      { label: "Se områdeguidene", href: "/omrader/costa-blanca-nord" },
    ]},
  ],
  "bolig-som-er-lett-a-selge-igjen-spania": [
    { headingIncludes: "Mikrobeliggenhet", links: [
      { label: "Havutsikt eller gangavstand?", href: "/magasin/havutsikt-eller-gangavstand-costa-blanca" },
    ]},
    { headingIncludes: "kvaliteter", links: [
      { label: "Nybygg eller bruktbolig?", href: "/magasin/nybygg-eller-bruktbolig-costa-blanca" },
    ]},
  ],
  "bolig-under-bygging-eller-ferdig-spania": [
    { headingIncludes: "Betalingsplanen", links: [
      { label: "Planlegg valutabuffer og betalinger", href: "/guide/spansk-bankkonto-valutaveksling" },
    ]},
    { headingIncludes: "Bankgaranti", links: [
      { label: "Komplett guide til bankgaranti ved nybygg", href: "/guide/nybygg-i-spania" },
    ]},
    { headingIncludes: "Leveringstid", links: [
      { label: "Komplett guide til nybygg i Spania", href: "/guide/nybygg-i-spania" },
    ]},
  ],

  "costa-blanca-nord-500000-euro-hva-kjope-na": [
    { headingIncludes: "€456.000", links: [
      { label: "Se N9098", href: "/eiendommer/N9098" },
      { label: "Se Benidorm-området", href: "/omrader/costa-blanca-nord/benidorm" },
    ]},
    { headingIncludes: "€516.000", links: [
      { label: "Se N9096", href: "/eiendommer/N9096" },
    ]},
    { headingIncludes: "€375.000", links: [
      { label: "Se N9203", href: "/eiendommer/N9203" },
      { label: "Se Villajoyosa-området", href: "/omrader/costa-blanca-nord/villajoyosa" },
    ]},
    { headingIncludes: "budsjettet", links: [
      { label: "Hva får du for 4, 6, 8 og 10 millioner?", href: "/magasin/hva-far-du-for-4-6-8-10-millioner-costa-blanca" },
    ]},
  ],
  "benidorm-villa-456000-vs-516000": [
    { headingIncludes: "N9098", links: [
      { label: "Åpne N9098", href: "/eiendommer/N9098" },
    ]},
    { headingIncludes: "N9096", links: [
      { label: "Åpne N9096", href: "/eiendommer/N9096" },
    ]},
    { headingIncludes: "dyrere", links: [
      { label: "Slik vurderer du videresalg", href: "/magasin/bolig-som-er-lett-a-selge-igjen-spania" },
    ]},
  ],
  "finestrat-villa-650000-700000-735000": [
    { headingIncludes: "N9010", links: [
      { label: "Åpne N9010", href: "/eiendommer/N9010" },
    ]},
    { headingIncludes: "N8313", links: [
      { label: "Åpne N8313", href: "/eiendommer/N8313" },
    ]},
    { headingIncludes: "SP1296", links: [
      { label: "Åpne SP1296", href: "/eiendommer/SP1296" },
    ]},
    { headingIncludes: "kontrollert", links: [
      { label: "Områdeguide Finestrat", href: "/omrader/costa-blanca-nord/finestrat" },
      { label: "Nybygg i Finestrat – kjøperguide", href: "/omrader/costa-blanca-nord/finestrat" },
    ]},
  ],
  "villajoyosa-275000-vs-375000": [
    { headingIncludes: "N9860", links: [
      { label: "Åpne N9860", href: "/eiendommer/N9860" },
    ]},
    { headingIncludes: "N9203", links: [
      { label: "Åpne N9203", href: "/eiendommer/N9203" },
    ]},
    { headingIncludes: "€100.000", links: [
      { label: "Sammenlign Villajoyosa med Benidorm, Finestrat og Albir", href: "/magasin/albir-finestrat-villajoyosa-benidorm-hvor-kjope" },
    ]},
  ],

  "costa-blanca-nord-under-300000-tre-kjop": [
    { headingIncludes: "SP0674", links: [
      { label: "Åpne SP0674", href: "/eiendommer/SP0674" },
    ]},
    { headingIncludes: "N9860", links: [
      { label: "Åpne N9860", href: "/eiendommer/N9860" },
    ]},
    { headingIncludes: "N6149", links: [
      { label: "Åpne N6149", href: "/eiendommer/N6149" },
    ]},
  ],
  "600000-euro-benidorm-polop-finestrat": [
    { headingIncludes: "N9095", links: [
      { label: "Åpne N9095", href: "/eiendommer/N9095" },
      { label: "Områdeguide Benidorm", href: "/omrader/costa-blanca-nord/benidorm" },
    ]},
    { headingIncludes: "N8511", links: [
      { label: "Åpne N8511", href: "/eiendommer/N8511" },
      { label: "Områdeguide Polop", href: "/omrader/costa-blanca-nord/polop" },
    ]},
    { headingIncludes: "SP1617", links: [
      { label: "Åpne SP1617", href: "/eiendommer/SP1617" },
      { label: "Områdeguide Finestrat", href: "/omrader/costa-blanca-nord/finestrat" },
    ]},
  ],
  "finestrat-430000-leilighet-eller-bungalow": [
    { headingIncludes: "SP1663", links: [
      { label: "Åpne SP1663", href: "/eiendommer/SP1663" },
    ]},
    { headingIncludes: "N8643", links: [
      { label: "Åpne N8643", href: "/eiendommer/N8643" },
    ]},
    { headingIncludes: "side ved side", links: [
      { label: "Nybygg i Finestrat – kjøperguide", href: "/omrader/costa-blanca-nord/finestrat" },
    ]},
  ],

  "finestrat-rundt-700000-114-155-314-m2": [
    { headingIncludes: "N9835", links: [{ label: "Åpne N9835", href: "/eiendommer/N9835" }] },
    { headingIncludes: "N8313", links: [{ label: "Åpne N8313", href: "/eiendommer/N8313" }] },
    { headingIncludes: "N8058", links: [{ label: "Åpne N8058", href: "/eiendommer/N8058" }] },
    { headingIncludes: "€/m²", links: [
      { label: "Nybygg i Finestrat – kjøperguide", href: "/omrader/costa-blanca-nord/finestrat" },
    ]},
  ],
  "finestrat-735000-vs-735950": [
    { headingIncludes: "SP1296", links: [{ label: "Åpne SP1296", href: "/eiendommer/SP1296" }] },
    { headingIncludes: "N9834", links: [{ label: "Åpne N9834", href: "/eiendommer/N9834" }] },
    { headingIncludes: "forklaringen", links: [
      { label: "Slik vurderer du en bolig for videresalg", href: "/magasin/bolig-som-er-lett-a-selge-igjen-spania" },
    ]},
  ],

};

function contextualLinksFor(slug: string, heading: string): ContextualLink[] {
  const rules = [
    ...(CONTEXTUAL_GUIDE_LINKS[slug] || []),
    ...(CONTEXTUAL_CORPORATE_LINKS[slug] || []),
    ...(CONTEXTUAL_MAGAZINE_LINKS[slug] || []),
  ];
  return rules
    .filter((rule) => heading.toLowerCase().includes(rule.headingIncludes.toLowerCase()))
    .flatMap((rule) => rule.links);
}

function resolveRelatedArticles(article: Article, silo: ReturnType<typeof articleSilo>) {
  const curatedSlugs = silo === "guide"
    ? RELATED_GUIDE_SLUGS[article.slug] || []
    : silo === undefined
      ? RELATED_MAGAZINE_SLUGS[article.slug] || []
      : [];
  const curated = curatedSlugs
    .map((slug) => allArticles.find((item) => item.slug === slug))
    .filter((item): item is Article => item !== undefined && !RETIRED_ARTICLE_SLUGS.has(item.slug));

  const fallback = allArticles.filter(
    (item) =>
      item.slug !== article.slug &&
      !RETIRED_ARTICLE_SLUGS.has(item.slug) &&
      articleSilo(item) === silo &&
      !curated.some((curatedItem) => curatedItem.slug === item.slug),
  );

  return [...curated, ...fallback].slice(0, 3);
}

/** Delt artikkelvisning for /magasin, /kjopsprosess og /guide. Silo-bevisst. */
export function ArticleView({ article }: { article: Article }) {
  const silo = articleSilo(article);
  const hub = silo ? SILO_META[silo] : { label: "Magasin", href: "/magasin" };
  const canonicalPath = articlePath(article);
  const relatedArticles = resolveRelatedArticles(article, silo);
  const isCorporate = silo === "corporate";
  const isCurrentMarketArticle = article.category === "Marked akkurat nå" && !article.slug.startsWith("utleie-spania-10-prosent-iva");
  const currentMarketMaxAgeDays = 45;
  const currentMarketAgeDays = isCurrentMarketArticle
    ? Math.floor((Date.now() - new Date(article.updated).getTime()) / 86_400_000)
    : 0;
  const isStaleMarketSnapshot = isCurrentMarketArticle && currentMarketAgeDays > currentMarketMaxAgeDays;
  const personalAuthor =
    article.author ||
    (silo === "guide" ? { name: "Freddy Bremseth", href: "/om-oss/freddy" } : null);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription,
    image: `${BASE}${article.image}`,
    datePublished: article.date,
    dateModified: article.updated,
    about: article.keywords,
    mentions: isCorporate
      ? ["Bedriftshytte i Spania", "Firmabolig", "Costa Blanca", "Ansattgode"]
      : ["Boligkjøp i Spania", "Costa Blanca", "Nybygg i Spania", "Eiendomsrådgivning"],
    author: personalAuthor
      ? {
          "@type": "Person",
          name: personalAuthor.name,
          ...(personalAuthor.href ? { url: `${BASE}${personalAuthor.href}` } : {}),
        }
      : { "@type": "Organization", name: isCorporate ? "Zen Corporate Homes" : "Zen Eco Homes", url: BASE },
    publisher: { "@type": "Organization", name: "Zen Eco Homes", url: BASE },
    mainEntityOfPage: `${BASE}${canonicalPath}`,
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: article.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const breadcrumbItems = isCorporate
    ? [
        { "@type": "ListItem", position: 1, name: "Forside", item: BASE },
        { "@type": "ListItem", position: 2, name: "Bedriftshytte i Spania", item: `${BASE}/bedriftshytte-spania` },
        { "@type": "ListItem", position: 3, name: "Guider", item: `${BASE}/bedriftshytte-spania/guider` },
        { "@type": "ListItem", position: 4, name: article.title, item: `${BASE}${canonicalPath}` },
      ]
    : [
        { "@type": "ListItem", position: 1, name: "Forside", item: BASE },
        { "@type": "ListItem", position: 2, name: hub.label, item: `${BASE}${hub.href}` },
        { "@type": "ListItem", position: 3, name: article.title, item: `${BASE}${canonicalPath}` },
      ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbItems,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      {article.faq.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

      <section className="page-hero compact-hero article-hero">
        <Link className="text-button light article-back-link" href={hub.href}>
          <ArrowLeft size={17} /> {hub.label}
        </Link>
        <p className="eyebrow">{article.category}</p>
        <h1>{article.title}</h1>
        <p>{article.excerpt}</p>
        <div className="article-hero-meta">
          {personalAuthor && (
            personalAuthor.href ? (
              <Link href={personalAuthor.href}>Av {personalAuthor.name}</Link>
            ) : (
              <span>Av {personalAuthor.name}</span>
            )
          )}
          <span><CalendarDays size={16} /> Publisert {new Intl.DateTimeFormat("nb-NO").format(new Date(article.date))}</span>
          {article.updated !== article.date && (
            <span>Sist oppdatert {new Intl.DateTimeFormat("nb-NO").format(new Date(article.updated))}</span>
          )}
          <span><Clock size={16} /> {article.readingTime}</span>
        </div>
      </section>

      <section className={`section article-shell${article.slug.startsWith("utleie-spania-10-prosent-iva") ? " rental-tax-article" : ""}`}>
        {article.slug === "slik-presenterer-du-bedriftshytte-for-styret" ? (
          <ResilientImage className="article-cover-image" src={article.image} alt={article.imageAlt} width={1305} height={816} sizes="(max-width: 768px) calc(100vw - 32px), 1200px" priority />
        ) : (
          <ResilientNativeImage className="article-cover-image" src={article.image} alt={article.imageAlt} />
        )}

        <div className="article-layout">
          <article className={`article-main${article.slug === "finansiere-bolig-i-spania" ? " finance-guide-article" : ""}${article.slug === "hvorfor-jeg-radet-nordmenn-til-a-kjope-bolig-i-spania-i-2023" ? " article-2023-link-style" : ""}${article.slug === "slik-presenterer-du-bedriftshytte-for-styret" ? " corporate-board-article" : ""}`}>
            <div className="article-intro">
              {isCurrentMarketArticle && (
                <div className="market-snapshot-note">
                  <strong>
                    {isStaleMarketSnapshot ? "Historisk markedsøyeblikksbilde" : "Markedsøyeblikksbilde"} ·{" "}
                    {new Intl.DateTimeFormat("nb-NO").format(new Date(article.updated))}
                  </strong>
                  <span>
                    {isStaleMarketSnapshot
                      ? "Denne sammenligningen er eldre enn 45 dager og vises som historikk. Pris, tilgjengelighet og prosjektstatus kan ha endret seg vesentlig; bruk lenkene som referanse og be om dagens alternativer."
                      : "Objektene er brukt som konkrete sammenligningseksempler. Pris, tilgjengelighet, leveranse og enhet må bekreftes på nytt før visning eller reservasjon."}
                  </span>
                </div>
              )}
              {silo === "guide" && !["finansiere-bolig-i-spania", "guide-tomtekjop-bygging-i-spania", "juridiske-fallgruver-boligkjop-spania", "nie-skattenummer-spania", "boliglan-spansk-bank-nordmenn", "spansk-bankkonto-valutaveksling", "lopende-kostnader-eie-bolig-spania", "utleie-inntektspotensial-bolig-spania", "skatt-ved-salg-bolig-spania", "arv-gaveskatt-bolig-spania"].includes(article.slug) && (
                <p className="article-cluster-link">
                  Denne artikkelen er en del av{" "}
                  <Link href="/guide/kjope-bolig-i-spania">vår komplette guide til å kjøpe bolig i Spania</Link>.
                </p>
              )}
              {article.intro.map((paragraph) => (
                <p key={paragraph}>{renderInlineContent(paragraph)}</p>
              ))}
            </div>

            {(article.slug === "hva-er-en-bedriftshytte-i-spania" ||
              article.slug === "bedriftshytte-mot-hotell-og-leie") && (
              <section className="article-section">
                <p className="eyebrow">Test et scenario</p>
                <h2>{article.slug === "bedriftshytte-mot-hotell-og-leie" ? "Sammenlign eierskap med hotell" : "Bedriftshytte-kalkulator"}</h2>
                <p>
                  {article.slug === "bedriftshytte-mot-hotell-og-leie"
                    ? "Legg inn faktiske bedriftsopphold, kjøpesum, drift, kapitalkostnad og eiertid. Hotellalternativet beregnes bare på opphold virksomheten ellers kunne ha kjøpt – ikke på ferieuker for ansatte."
                    : "Bruk kalkulatoren til å teste kjøpesum, antall brukere, ferieuker, drift, kapitalkostnad og faktiske bedriftsopphold mot et hotellalternativ. Tallene er et planleggingsscenario – ikke investerings-, skatte- eller regnskapsråd."}
                </p>
                <CorporateHomeCalculator />
              </section>
            )}

            {article.slug === "slik-presenterer-du-bedriftshytte-for-styret" && <CorporateBoardCalculator />}

            {article.slug === "hva-far-du-for-4-6-8-10-millioner-costa-blanca" && (
              <PurchaseBudgetCalculator />
            )}

            {article.slug === "hva-far-du-for-pengene-costa-blanca-nord-na" && (
              <>
                <MarketBudgetComparison />
                <PurchaseBudgetCalculator />
              </>
            )}

            {article.sections.map((section) => {
              const contextualLinks = contextualLinksFor(article.slug, section.heading);
              return (
                <section className="article-section" key={section.heading}>
                  {article.slug === "nie-skattenummer-spania" && [
                    "Søke om NIE i Spania", "Søke om NIE i Norge", "Få hjelp via fullmakt",
                    "Slik fyller du ut EX-15", "Hva er Modelo 790 Código 012?"
                  ].includes(section.heading)
                    ? <h3>{section.heading}</h3>
                    : <h2>{section.heading}</h2>}
                  {((article.slug === "nybygg-eller-bruktbolig-costa-blanca" &&
                    section.heading.startsWith("Bruktbolig: du kjøper det du ser")) ||
                    (article.slug === "costa-blanca-nord-vs-sor-livsstil-priser" &&
                    section.heading.startsWith("Hva er forskjellen på Costa Blanca Nord og Sør?"))) && (
                    <figure className="my-7 overflow-hidden rounded-xl">
                      <ResilientNativeImage
                        className="block h-auto w-full rounded-xl"
                        src={article.slug === "nybygg-eller-bruktbolig-costa-blanca"
                          ? "/assets/magasin-covers/Før og etter_ Leilighet med havutsikt.png"
                          : "/assets/magasin-covers/Costa Blanca nord eller sør_ Områdeguide.png"}
                        alt={article.slug === "nybygg-eller-bruktbolig-costa-blanca"
                          ? "Illustrasjon: eldre leilighet med tegn på fukt sammenlignet med moderne, lyst nybygg på Costa Blanca"
                          : "Illustrert sammenligning av fjell, grønt og småbyer i Costa Blanca Nord med strender og byliv i Costa Blanca Sør"}
                      />
                      <figcaption className="mt-2 text-sm text-slate-600">
                        {article.slug === "nybygg-eller-bruktbolig-costa-blanca"
                          ? "Illustrasjonsbilde: Ulike boligstandarder. Konkrete boliger må alltid vurderes individuelt."
                          : "Illustrasjonsbilde: Forskjeller i landskap og livsstil. Velg område ut fra egne prioriteringer."}
                      </figcaption>
                    </figure>
                  )}
                  {article.slug === "finestrat-eller-polop-bolig-livsstil" && (() => {
                    const images: Record<string, { file: string; alt: string; caption: string; author: string; license: string; licenseUrl: string; source: string }> = {
                      "Monte Ponoig: fjellet som gir Polop sin særegne atmosfære": {
                        file: "Polop_i_el_Panoig.jpg",
                        alt: "Gamle Polop med Monte Ponoig i bakgrunnen på Costa Blanca",
                        caption: "Polop og fjellmassivet Ponoig, et av områdets mest karakteristiske landskap.",
                        author: "Espencat", license: "Public domain",
                        licenseUrl: "https://commons.wikimedia.org/wiki/File:Polop_i_el_Panoig.jpg",
                        source: "https://commons.wikimedia.org/wiki/File:Polop_i_el_Panoig.jpg",
                      },
                      "Finestrat: stor utbygging og viktige prisforskjeller i åssiden": {
                        file: "Vista_de_Benidorm_i_la_cala_de_Finestrat_amb_la_serra_de_la_Cortina_a_primer_terme_des_del_Puig_Campana.jpg",
                        alt: "Panoramautsikt fra Puig Campana over Sierra Cortina, Cala de Finestrat og Benidorms skyline",
                        caption: "Sierra Cortina, Cala de Finestrat og Benidorm sett fra Puig Campana. Oversiktsfoto fra 2015, ikke bilde av et bestemt nybyggprosjekt.",
                        author: "Joanbanjo", license: "CC BY-SA 4.0",
                        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
                        source: "https://commons.wikimedia.org/wiki/File:Vista_de_Benidorm_i_la_cala_de_Finestrat_amb_la_serra_de_la_Cortina_a_primer_terme_des_del_Puig_Campana.jpg",
                      },
                      "Sierra Cortina: fra villaområder ved motorveien til luksus med utsikt": {
                        file: "Sierra_Cortina.jpg",
                        alt: "Fotografi av Sierra Cortina-området ved Finestrat",
                        caption: "Sierra Cortina. Området har ulike delmarkeder og boligtyper.",
                        author: "PiotrMig", license: "CC BY-SA 4.0",
                        licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
                        source: "https://commons.wikimedia.org/wiki/File:Sierra_Cortina.jpg",
                      },
                    };
                    const photo = images[section.heading];
                    if (!photo) return null;
                    return (
                      <figure className="my-7">
                        <ResilientNativeImage
                          className="block h-auto w-full rounded-xl"
                          src={`https://commons.wikimedia.org/wiki/Special:FilePath/${photo.file}`}
                          alt={photo.alt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                        />
                        <figcaption className="mt-2 text-sm text-slate-600">
                          {photo.caption} Foto: <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.author} / Wikimedia Commons</a>
                          {" · "}<a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>.
                          {" "}Originalfoto, uten redigering.
                        </figcaption>
                      </figure>
                    );
                  })()}
                  {article.slug === "boliglan-spania-valencia-november-2026" && section.heading === "Hva koster et boliglån i Spania?" && (
                    <div id="boliglanskalkulator" style={{ marginBlock: 24, minWidth: 0 }}>
                      <MortgageCalculator price={400000} locale="no" editablePrice />
                      <p style={{ fontSize: "0.9rem" }}>Beregningen gjelder renter og avdrag, uten kjøpskostnader, gebyrer og forsikringer. Renten er et justerbart eksempel, ikke et banktilbud.</p>
                    </div>
                  )}
                  {section.body?.map((paragraph, paragraphIndex) => {
                    if (article.slug === "lopende-kostnader-eie-bolig-spania") {
                      const body = section.body ?? [];
                      const isCostHeading = (line: string) => /^(Anslåtte årlige (?:strøm|vann)kostnader:|Anslåtte årlige kostnader:|Anbefalt årlig avsetning:)$/.test(line);
                      const isCostRow = (line: string) => /^(Leilighet|Villa(?: med privat basseng)?):\s+.+/.test(line);
                      const hasPair = (index: number) => isCostHeading(body[index] ?? "") && isCostRow(body[index + 1] ?? "") && isCostRow(body[index + 2] ?? "") && body[index + 1].split(":")[0] !== body[index + 2].split(":")[0];
                      if (hasPair(paragraphIndex)) {
                        return <div className="editorial-cost-group" key={paragraph}>
                          <p><strong>{paragraph}</strong></p>
                          <dl className="editorial-cost-summary">{body.slice(paragraphIndex + 1, paragraphIndex + 3).map((item) => {
                            const colon = item.indexOf(":");
                            return <div key={item}><dt>{item.slice(0, colon)}</dt><dd>{renderInlineContent(item.slice(colon + 1).trim())}</dd></div>;
                          })}</dl>
                        </div>;
                      }
                      if (hasPair(paragraphIndex - 1) || hasPair(paragraphIndex - 2)) return null;
                    }
                    if (article.slug === "lopende-kostnader-eie-bolig-spania" && paragraph.startsWith("• ")) {
                      if (paragraphIndex > 0 && section.body?.[paragraphIndex - 1]?.startsWith("• ")) return null;
                      const items = section.body?.slice(paragraphIndex).filter((line, i, lines) =>
                        i === 0 || lines.slice(0, i).every((previous) => previous.startsWith("• "))
                      ).filter((line) => line.startsWith("• ")) ?? [];
                      const isCostPair = items.length === 2 && items.every((item) => /^• (Leilighet|Villa):\s/.test(item));
                      if (isCostPair) return <dl className="editorial-cost-summary" key={paragraph}>{items.map((item) => { const colon = item.indexOf(":"); return <div key={item}><dt>{item.slice(2, colon)}</dt><dd>{renderInlineContent(item.slice(colon + 1).trim())}</dd></div>; })}</dl>;
                      return <ul className="article-bullets" key={paragraph}>{items.map((item) => {
                        const match = item.slice(2).match(/^([^:]+:)(.*)$/);
                        return <li key={item}>{match ? <><strong>{match[1]}</strong>{match[2]}</> : item.slice(2)}</li>;
                      })}</ul>;
                    }
                    if (article.slug === "lopende-kostnader-eie-bolig-spania" &&
                        section.heading === "Hva koster det å eie bolig i Spania?" &&
                        paragraph.startsWith("Tabellen nedenfor sammenligner")) {
                      return <div className="editorial-table-group" key={paragraph}>
                        <p className="editorial-table-intro">{renderInlineContent(paragraph)}</p>
                        {section.table && <CostArticleTable table={section.table} highlightTotals />}
                        {section.tableNote && <p className="editorial-table-note">{renderInlineContent(section.tableNote)}</p>}
                        {section.optionalTableIntro && <p className="editorial-table-intro">{renderInlineContent(section.optionalTableIntro)}</p>}
                        {section.optionalTable && <CostArticleTable table={section.optionalTable} />}
                      </div>;
                    }
                    if (article.slug === "lopende-kostnader-eie-bolig-spania" &&
                        (/^Anslåtte årlige (strøm|vann)kostnader:$/.test(paragraph) ||
                         paragraph === "Anslåtte årlige kostnader:" ||
                         paragraph === "Anbefalt årlig avsetning:")) {
                      return <p key={paragraph}><strong>{paragraph}</strong></p>;
                    }
                    if (article.slug === "lopende-kostnader-eie-bolig-spania" && paragraph.startsWith("Eksempel:")) {
                      return <p key={paragraph}><strong>Eksempel</strong>{paragraph.slice("Eksempel".length)}</p>;
                    }
                    if (article.slug === "lopende-kostnader-eie-bolig-spania" && paragraph.startsWith("#### ")) {
                      return <h4 key={paragraph}>{paragraph.slice(5)}</h4>;
                    }
                    if ((article.slug === "lopende-kostnader-eie-bolig-spania" || article.slug === "nie-skattenummer-spania" || article.slug === "finansiere-bolig-i-spania") && paragraph.startsWith("### ")) {
                      return <h3 key={paragraph}>{paragraph.slice(4)}</h3>;
                    }
                    if (paragraph.includes("[[") || paragraph.includes("**") || article.slug === "det-du-ikke-ser-i-boligannonsen" || article.slug === "hvorfor-god-eiendomsradgiver-er-viktig" || article.slug === "idealista-finn-ikke-alltid-til-a-stole-pa" || article.slug === "guide-tomtekjop-bygging-i-spania") {
                      return <p key={paragraph}>{renderInlineContent(paragraph)}</p>;
                    }
                    if (article.slug === "hvorfor-jeg-radet-nordmenn-til-a-kjope-bolig-i-spania-i-2023") {
                      const inlineLinks: Record<string, string> = {
                        "boligkjøp i Spania": "/guide/kjope-bolig-i-spania",
                        "midlertidig stans i ikke-essensiell byggeaktivitet våren 2020": "https://www.europapress.es/economia/noticia-grandes-constructoras-inmobiliarias-paralizan-obras-espana-20200330190441.html",
                        "valutakursen": "/guide/spansk-bankkonto-valutaveksling",
                        "Idealistas historikk for Alicante by": "https://www.idealista.com/sala-de-prensa/informes-precio-vivienda/venta/comunitat-valenciana/alicante/alicante-alacant/historico/",
                        "Du trenger ikke kjøpe i dag.": "/magasin/kjop-bolig-i-spania-na-eller-vente",
                      };
                      const linkedText = paragraph.split(/(boligkjøp i Spania|midlertidig stans i ikke-essensiell byggeaktivitet våren 2020|valutakursen|Idealistas historikk for Alicante by|Du trenger ikke kjøpe i dag\.)/g);
                      return (
                        <p key={paragraph}>
                          {linkedText.map((part, i) => {
                            const href = inlineLinks[part];
                            if (!href) return part;
                            return href.startsWith("http")
                              ? <a key={i} href={href} target="_blank" rel="noopener noreferrer">{part}</a>
                              : <Link key={i} href={href}>{part}</Link>;
                          })}
                        </p>
                      );
                    }
                    return <p key={paragraph}>{paragraph}</p>;
                  })}
                  {section.bullets && (
                    <ul className="article-bullets">
                      {section.bullets.map((bullet) => (
                        <li key={bullet}>{renderInlineContent(bullet)}</li>
                      ))}
                    </ul>
                  )}
                  {section.afterBullets?.map((paragraph) => (
                    <p key={paragraph}>{renderInlineContent(paragraph)}</p>
                  ))}
                  {section.table && !(article.slug === "lopende-kostnader-eie-bolig-spania" && section.heading === "Hva koster det å eie bolig i Spania?") && (
                    <div className="article-table-wrap">
                      <div className="article-table-scroll">
                        <table className="article-table">
                          <thead>
                            <tr>
                              {section.table.headers.map((h) => (
                                <th scope="col" key={h}>{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row, ri) => (
                              <tr key={ri}>
                                {row.map((cell, ci) => (
                                  <td key={ci}>{cell}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="article-table-cards">
                        {section.table.rows.map((row, ri) => (
                          <dl className="article-table-card" key={ri}>
                            {row.map((cell, ci) => (
                              <div className="article-table-card-field" key={ci}>
                                <dt>{section.table?.headers[ci] ?? `Kolonne ${ci + 1}`}</dt>
                                <dd>{cell}</dd>
                              </div>
                            ))}
                          </dl>
                        ))}
                      </div>
                      {section.table.caption && <p className="article-table-caption">{section.table.caption}</p>}
                    </div>
                  )}
                  {contextualLinks.length > 0 && (
                    <nav className="article-context-links" aria-label={`Relaterte guider til ${section.heading}`}>
                      <span>Les også</span>
                      {contextualLinks.map((link) => (
                        <Link href={withArticleAttribution(link.href, article.slug, isCurrentMarketArticle)} key={link.href}>
                          {link.label} <ArrowRight size={14} />
                        </Link>
                      ))}
                    </nav>
                  )}
                </section>
              );
            })}

            {article.nextSteps.length > 0 && <section className="article-next-steps">
              <p className="eyebrow">Anbefalte neste steg</p>
              <h2>Slik går du videre</h2>
              <ol>
                {article.nextSteps.map((step) => (
                  <li key={step}>{renderInlineContent(step)}</li>
                ))}
              </ol>
              {article.cta && (
                <Link className="contact-button" href={withArticleAttribution(article.cta.href, article.slug, isCurrentMarketArticle)}>
                  {article.cta.label} <ArrowRight size={17} />
                </Link>
              )}
            </section>}

            {article.faq.length > 0 && (
              <section className="article-faq">
                <p className="eyebrow">Vanlige spørsmål</p>
                <h2>FAQ</h2>
                <div className="faq-accordion">
                  {article.faq.map((item, index) => (
                    <details key={item.question} open={index === 0}>
                      <summary>{renderInlineContent(item.question)}</summary>
                      <p>{renderInlineContent(item.answer)}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
          </article>

          <aside className="article-aside">
            <section className="article-help">
              <p className="eyebrow">Trenger du hjelp?</p>
              <h3>Få en personlig vurdering</h3>
              <p>
                {isCorporate
                  ? "Vi hjelper virksomheten å vurdere modell, budsjett, område, boligtype, drift og neste steg."
                  : "Vi hjelper deg å finne områder og boliger som passer dine ønsker, se helheten i budsjettet og avklare viktige spørsmål før du bestemmer deg."}
              </p>
              <Link className="contact-button" href={isCorporate ? "/bedriftshytte-spania/slik-presenterer-du-bedriftshytte-for-styret#styrekalkulator" : withArticleAttribution("/booking", article.slug, isCurrentMarketArticle)}>
                {isCorporate ? "Be om bedriftsvurdering" : "Book en uforpliktende boligprat"} <ArrowRight size={17} />
              </Link>
            </section>

            {article.slug !== "hvorfor-jeg-radet-nordmenn-til-a-kjope-bolig-i-spania-i-2023" && (silo === "guide" || relatedArticles.length > 0) && (
              <section className="article-related">
                <p className="eyebrow">Les videre</p>
                <h3>{silo === "guide" ? "Hovedguide og relaterte guider" : "Relaterte artikler"}</h3>
                <nav>
                  {silo === "guide" && (
                    <>
                      <Link href="/guide/kjope-bolig-i-spania">
                        <span>Kjøpe bolig i Spania – komplett hovedguide</span><ArrowRight size={15} />
                      </Link>
                      <Link href="/omrader">
                        <span>Utforsk områdene på Costa Blanca</span><ArrowRight size={15} />
                      </Link>
                      <Link href="/eiendommer">
                        <span>Se boliger som er til salgs</span><ArrowRight size={15} />
                      </Link>
                    </>
                  )}
                  {relatedArticles.map((item) => (
                    <Link key={item.slug} href={articlePath(item)}>
                      <span>{item.title}</span><ArrowRight size={15} />
                    </Link>
                  ))}
                </nav>
              </section>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}

/** Delt metadata-bygger for artikkelsidene (kanonisk = silo-sti). */
export function buildArticleMetadata(article: Article) {
  const canonicalPath = articleBasePath(article) + `/${article.slug}`;
  return {
    title: { absolute: article.seoTitle },
    description: article.seoDescription,
    keywords: article.keywords,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title: article.seoTitle,
      description: article.seoDescription,
      url: `${BASE}${canonicalPath}`,
      type: "article" as const,
      publishedTime: article.date,
      modifiedTime: article.updated,
      images: [{ url: article.image, alt: article.imageAlt }],
    },
  };
}
