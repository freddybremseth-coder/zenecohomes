import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock } from "lucide-react";

import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { homeLanguageLinks } from "@/lib/i18n";
import { allArticles, articlePath, articleSilo, getMagazineArticle, LEGACY_MARKET_COMPARISON_SLUGS } from "@/lib/magazine";
import { corporateArticles } from "@/lib/corporate-content";
import { fetchPublishedPosts } from "@/lib/website-content";

// Artikler som er slått sammen med kanoniske guider skal ikke annonseres som selvstendige magasinartikler.
// Behold redirectene for gamle lenker og søkemotorer.
const REDIRECTED_MAGAZINE_SLUGS = new Set([
  "kjopsprosess-bolig-i-spania",
  "finansiering-notar-nie-boligkjop-spania",
  "innlandet-finca-olivengard-spania",
  "omkostninger-nybygg-spania",
  "bankgaranti-nybygg-spania",
  "energieffektive-nybygg-spania",
  "nybygg-finestrat-omradeguide",
  "lan-i-norge-eller-spania-boligkjop",
  "overfore-penger-norge-spania-boligkjop",
  "7-dyre-feil-nordmenn-bolig-spania",
]);

const booksUrl = "https://books.freddybremseth.com";
const bookUrl = (slug: string) => `${booksUrl}/book/${slug}`;

const articleCovers: Record<string, string> = {
  "boligmarkedet-costa-blanca-hosten-2026": "/assets/areas.jpg",
  "omradeguide-eiendomskjop-i-spania": "/assets/magasin-covers/omradevalg.svg",
  "guide-tomtekjop-bygging-i-spania": "/assets/magasin-covers/tomt-bygg.svg",
  "kjop-bolig-i-spania-na-eller-vente": "/assets/magasin-covers/kjope-na.svg",
  "finansiering-notar-nie-boligkjop-spania": "/assets/magasin-covers/finansiering.svg",
  "kjopsprosess-bolig-i-spania": "/assets/magasin-covers/kjopsprosess.svg",
  "hvorfor-god-eiendomsradgiver-er-viktig": "/assets/magasin-covers/radgiver.svg",
  "idealista-finn-ikke-alltid-til-a-stole-pa": "/assets/magasin-covers/boligportaler.svg",
  "omkostninger-nybygg-spania": "/assets/magasin-covers/finansiering.svg",
  "bankgaranti-nybygg-spania": "/assets/magasin-covers/kjopsprosess.svg",
  "nybygg-finestrat-omradeguide": "/assets/magasin-covers/omradevalg.svg",
  "utleie-inntektspotensial-bolig-spania": "/assets/magasin-covers/utleie-inntekt.svg",
  "lopende-kostnader-eie-bolig-spania": "/assets/magasin-covers/kostnader-eie.svg",
  "innlandet-finca-olivengard-spania": "/assets/magasin-covers/innlandet-livsstil.svg",
  "energieffektive-nybygg-spania": "/assets/magasin-covers/energi-baerekraft.svg",
  "juridiske-fallgruver-boligkjop-spania": "/assets/magasin-covers/juridisk.svg",
  "skatt-ved-salg-bolig-spania": "/assets/magasin-covers/skatt-salg.svg",
  "arv-gaveskatt-bolig-spania": "/assets/magasin-covers/arv-gave.svg",
  "nie-skattenummer-spania": "/assets/magasin-covers/nie-skattenummer.svg",
  "spansk-bankkonto-valutaveksling": "/assets/magasin-covers/bankkonto-valuta.svg",
  "boliglan-spansk-bank-nordmenn": "/assets/magasin-covers/boliglan-bank.svg",
  "hva-far-du-for-4-6-8-10-millioner-costa-blanca": "/assets/magasin-covers/finansiering.svg",
  "albir-finestrat-villajoyosa-benidorm-hvor-kjope": "/assets/magasin-covers/omradevalg.svg",
  "nybygg-eller-bruktbolig-costa-blanca": "/assets/magasin-covers/omradet-for-boligen.svg",
  "hva-koster-feriebolig-spania-i-aret": "/assets/magasin-covers/kostnader-eie.svg",
  "havutsikt-eller-gangavstand-costa-blanca": "/assets/magasin-covers/omradet-for-boligen.svg",
  "leilighet-eller-villa-costa-blanca": "/assets/magasin-covers/omradevalg.svg",
  "bolig-som-er-lett-a-selge-igjen-spania": "/assets/magasin-covers/radgiver.svg",
  "bolig-under-bygging-eller-ferdig-spania": "/assets/magasin-covers/kjopsprosess.svg",
  "hva-far-du-for-pengene-costa-blanca-nord-na": "/assets/areas.jpg",
  "costa-blanca-nord-500000-euro-hva-kjope-na": "/assets/areas.jpg",
  "benidorm-villa-456000-vs-516000": "/assets/magasin-covers/omradet-for-boligen.svg",
  "finestrat-villa-650000-700000-735000": "/assets/magasin-covers/omradevalg.svg",
  "villajoyosa-275000-vs-375000": "/assets/magasin-covers/kjope-na.svg",
  "costa-blanca-nord-under-300000-tre-kjop": "/assets/magasin-covers/kjope-na.svg",
  "600000-euro-benidorm-polop-finestrat": "/assets/magasin-covers/omradevalg.svg",
  "finestrat-430000-leilighet-eller-bungalow": "/assets/magasin-covers/omradet-for-boligen.svg",
  "finestrat-rundt-700000-114-155-314-m2": "/assets/magasin-covers/omradet-for-boligen.svg",
  "finestrat-735000-vs-735950": "/assets/magasin-covers/kjope-na.svg",
};

const bookGuides = [
  {
    title: "Altea",
    language: "Norsk",
    image: "/assets/books/altea-norsk.png",
    description: "Den hvite byen, havet og hverdagslivet.",
    slug: "guide-altea-no",
  },
  {
    title: "Calpe",
    language: "Norsk",
    image: "/assets/books/calpe-norsk.png",
    description: "Klippen, strendene og byen.",
    slug: "guide-calpe-no",
  },
  {
    title: "Finestrat",
    language: "Norsk",
    image: "/assets/books/finestrat-norsk.png",
    description: "Landsbyen, stranden og nybyen.",
    slug: "guide-finestrat-no",
  },
  {
    title: "La Nucia",
    language: "Norsk",
    image: "/assets/books/la-nucia-norsk.png",
    description: "Høydene mellom kyst og fjell.",
    slug: "guide-la-nucia-no",
  },
  {
    title: "Polop",
    language: "Norsk",
    image: "/assets/books/polop-norsk.png",
    description: "Fontene, fjell og stillhet over kysten.",
    slug: "guide-polop-no",
  },
  {
    title: "Benidorm",
    language: "English",
    image: "/assets/books/benidorm-english.jpg",
    description: "Beyond the high-rises.",
    slug: "guide-benidorm-en",
  },
  {
    title: "Dénia",
    language: "English",
    image: "/assets/books/denia-english.png",
    description: "Port, beaches and year-round life.",
    slug: "guide-denia-en",
  },
  {
    title: "El Campello",
    language: "English",
    image: "/assets/books/el-campello-english.png",
    description: "Beaches, marina and daily life.",
    slug: "guide-el-campello-en",
  },
  {
    title: "Sant Joan d'Alacant",
    language: "English",
    image: "/assets/books/sant-joan-english.png",
    description: "Residential life near Alicante.",
    slug: "guide-sant-joan-en",
  },
  {
    title: "Moraira",
    language: "Norsk",
    image: "/assets/books/moraira-norsk.jpg",
    description: "Områder, livsstil og hverdag.",
    slug: "guide-moraira-no",
  },
];

function formatDate(date: string | null) {
  const parsed = new Date(date || "");
  if (Number.isNaN(parsed.getTime())) return "Ny guide";
  return new Intl.DateTimeFormat("nb-NO").format(parsed);
}

function getArticleCover(slug: string) {
  return articleCovers[slug] || "/assets/magasin-covers/magasin-standard.svg";
}

/** Kanonisk lenke for en artikkel-slug: silo-sti (/guide, /kjopsprosess) når kjent, ellers /magasin. */
function hrefForSlug(slug: string): string {
  const article = getMagazineArticle(slug);
  return article ? articlePath(article) : `/magasin/${slug}`;
}

export const metadata = {
  title: "Magasin om bolig og livet i Spania | Zen Eco Homes",
  description:
    "Les markedsoppdateringer, lokale nyheter og artikler om boligmarkedet, områdene, prisutvikling og hverdagslivet i Spania fra Zen Eco Homes i dag.",
  alternates: {
    canonical: "/magasin",
  },
  openGraph: {
    title: "Magasin | Zen Eco Homes",
    description:
      "Markedsoppdateringer, lokale nyheter, boligprisutvikling og redaksjonelle artikler om bolig og hverdagsliv i Spania.",
    url: "https://www.zenecohomes.com/magasin",
    type: "website",
  },
};

export default async function MagazinePage() {
  const cmsArticles = await fetchPublishedPosts("magasin");
  const magazineCmsArticles = cmsArticles.filter((article) => {
    if (article.slug === "bolig-under-bygging-eller-ferdig-spania") return false;
    if (article.slug === "markedsoppdatering-costa-blanca-oktober-2026" || article.slug === "boligmarkedet-costa-blanca-hosten-2026") return false;
    if (LEGACY_MARKET_COMPARISON_SLUGS.has(article.slug) || REDIRECTED_MAGAZINE_SLUGS.has(article.slug)) return false;
    const known = getMagazineArticle(article.slug);
    return !known || !articleSilo(known);
  });
  const cmsSlugs = new Set(magazineCmsArticles.map((article) => article.slug));
  const fallbackArticles = allArticles.filter(
    (article) => article.slug !== "bolig-under-bygging-eller-ferdig-spania" && !cmsSlugs.has(article.slug) && !articleSilo(article) && !REDIRECTED_MAGAZINE_SLUGS.has(article.slug),
  );
  const currentMarketMaxAgeDays = 45;
  const marketAgeDays = (date: string) => Math.floor((Date.now() - new Date(date).getTime()) / 86_400_000);
  const isFreshMarketArticle = (article: (typeof fallbackArticles)[number]) =>
    article.category === "Marked akkurat nå" && marketAgeDays(article.updated) <= currentMarketMaxAgeDays;
  const currentMarketArticles = fallbackArticles.filter(isFreshMarketArticle);
  const evergreenFallbackArticles = fallbackArticles.filter((article) => !isFreshMarketArticle(article) && article.category !== "Markedsoppdatering Costa Blanca" && article.slug !== "boligmarkedet-costa-blanca-hosten-2026");

  return (
    <main className="magazine-page remaining-typography">
      <SiteHeader languageLinks={homeLanguageLinks("no")} />
      <section className="page-hero compact-hero image-hero">
        <p className="eyebrow">Magasin</p>
        <h1>Magasin om boligmarkedet og livet i Spania</h1>
        <p>
          Markedsoppdateringer, boligprisutvikling, lokale nyheter, livet i Spania og redaksjonelt innhold
          som gir mer kontekst rundt områdene og markedet.
        </p>
      </section>

      <section className="section magazine-budget-tool">
        <div>
          <p className="eyebrow">Fra min erfaring · Freddy Bremseth</p>
          <h2>Jeg anbefalte boligkjøp i 2023. Mange valgte å vente.</h2>
          <p>
            Under pandemien fulgte jeg utbyggere og boligprosjekter på Costa Blanca. Senere holdt jeg seminarer
            i Norge og møtte kjøpere som ventet på lavere priser og sterkere krone. Her forteller jeg hva jeg så,
            hva utviklingen har lært meg, og hvorfor jeg mener gode råd må bygge på kunnskap – ikke overskrifter.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="contact-button" href="/magasin/hvorfor-jeg-radet-nordmenn-til-a-kjope-bolig-i-spania-i-2023">
            Les min erfaring <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      <section className="section magazine-guide-bridge">
        <div>
          <p className="eyebrow">Hvor begynner boligjakten?</p>
          <h2>Finn artikler som passer fasen du er i</h2>
          <p>Fra områdevalg til kontrakt, overtakelse og løpende kostnader: les videre i en naturlig rekkefølge, med konkrete råd i hvert trinn.</p>
        </div>
        <nav aria-label="Les magasinet etter fase i boligkjøpet">
          <Link href="/magasin/bo-costa-blanca-uten-bil-beste-omrader"><span>01</span><div><strong>Velg område og hverdagsliv</strong><small>Gangavstand, transport og det som betyr noe utenfor visningen</small></div><ArrowRight size={16}/></Link>
          <Link href="/magasin/nybygg-under-oppforing-eller-innflyttingsklar-spania"><span>02</span><div><strong>Vurder prosjekt og kjøpsrisiko</strong><small>Byggestatus, garanti og levering før du signerer</small></div><ArrowRight size={16}/></Link>
          <Link href="/magasin/etter-boligkjop-spania-skjote-strom-vann-avgifter"><span>03</span><div><strong>Overta og eie boligen</strong><small>Skjøte, forsyning, sameie, skatt og videre oppfølging</small></div><ArrowRight size={16}/></Link>
        </nav>
      </section>

      <section className="section magazine-guide-bridge">
        <div>
          <p className="eyebrow">Ser du etter kjøperguider?</p>
          <h2>Kjøperguidene ligger samlet under Guide</h2>
          <p>
            De søkeorienterte guidene om kjøp, NIE, bank, juridikk, kostnader, tomt og nybygg ligger samlet
            under Guide. Magasin brukes til markedsoppdateringer, lokale nyheter og redaksjonelt innhold.
          </p>
        </div>
        <nav aria-label="Viktige kjøperguider">
          <Link href="/guide/kjope-bolig-i-spania"><span>01</span><div><strong>Kjøpe bolig i Spania</strong><small>Hjørnesteinsguiden til hele kjøpsreisen</small></div><ArrowRight size={16}/></Link>
          <Link href="/guide"><span>02</span><div><strong>Alle guider</strong><small>NIE, bank, juridikk, kostnader, område og nybygg</small></div><ArrowRight size={16}/></Link>
          <Link href="/kjopsprosessen"><span>03</span><div><strong>Kjøpsprosessen</strong><small>Slik jobber Zen Eco Homes fra behov til oppfølging</small></div><ArrowRight size={16}/></Link>
        </nav>
      </section>

      <section className="section magazine-budget-tool">
        <div>
          <p className="eyebrow">Boligbudsjett-kalkulator</p>
          <h2>Start med totalrammen – ikke annonseprisen</h2>
          <p>
            Regn bakover fra totalbudsjettet ditt og se en realistisk maksimal kjøpesum med skatt,
            dokument-/stempelavgift, juridisk bistand, notarius og register. NOK-beregningen bruker
            oppdatert EUR/NOK-kurs.
          </p>
        </div>
        <div className="hero-actions">
          <Link className="contact-button" href="/magasin/hva-far-du-for-4-6-8-10-millioner-costa-blanca#boligbudsjett-kalkulator">
            Åpne kalkulatoren <ArrowRight size={17} />
          </Link>
          <Link className="text-button" href="/magasin/hva-far-du-for-pengene-costa-blanca-nord-na">
            Se hva budsjettet kjøper nå
          </Link>
        </div>
      </section>

      <section className="section proof-section">
        <div className="section-heading">
          <p className="eyebrow">Redaksjonelle temaer</p>
          <h2>Dette finner du i Magasin</h2>
          <p>
            Magasin bygger bredde og aktualitet rundt boligmarkedet og hverdagen i Spania, mens de
            søkeorienterte kjøperguidene ligger samlet under Guide.
          </p>
        </div>
        <div className="magazine-topic-list">
          <article><Link href={hrefForSlug("boliglan-spania-valencia-november-2026")} className="magazine-topic-link"><span className="magazine-topic-number">01</span><div><h3>Markedsoppdateringer</h3><p>Endringer i tilbud, etterspørsel, kjøperinteresse og andre signaler fra boligmarkedet.</p><span className="magazine-topic-cta">Les siste markedsoppdatering <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
          <article><Link href={hrefForSlug("markedsoppdatering-costa-blanca-oktober-2026")} className="magazine-topic-link"><span className="magazine-topic-number">02</span><div><h3>Boligprisutvikling</h3><p>Redaksjonelle oppdateringer om priser og utvikling i relevante deler av Spania.</p><span className="magazine-topic-cta">Les om boligprisene <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
          <article><Link href={hrefForSlug("utleie-spania-10-prosent-iva-vedtatt-november-2026")} className="magazine-topic-link"><span className="magazine-topic-number">03</span><div><h3>Lokale nyheter</h3><p>Endringer i områder, infrastruktur, prosjekter og forhold som kan være relevante for boligkjøpere.</p><span className="magazine-topic-cta">Les om nye utleieregler <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
          <article><Link href={hrefForSlug("costa-blanca-vinteren-bo-feriebolig")} className="magazine-topic-link"><span className="magazine-topic-number">04</span><div><h3>Livet i Spania</h3><p>Hverdagsliv, sesonger, praktiske valg og erfaringer som gir mer kontekst enn en boligannonse.</p><span className="magazine-topic-cta">Les om livet i Spania <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
          <article><Link href={hrefForSlug("albir-eller-villajoyosa-hvor-bo")} className="magazine-topic-link"><span className="magazine-topic-number">05</span><div><h3>Nyheter fra Costa Blanca</h3><p>Lokale utviklingstrekk fra Costa Blanca Nord og Sør som kan påvirke områdene og markedet.</p><span className="magazine-topic-cta">Les lokal områdeartikkel <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
          <article><Link href={hrefForSlug("hvorfor-jeg-radet-nordmenn-til-a-kjope-bolig-i-spania-i-2023")} className="magazine-topic-link"><span className="magazine-topic-number">06</span><div><h3>Redaksjonelt</h3><p>Intervjuer, analyser og andre artikler som støtter nettstedets område- og markedskunnskap.</p><span className="magazine-topic-cta">Les redaksjonell kommentar <ArrowRight size={16} aria-hidden="true" /></span></div></Link></article>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">To måter å følge markedet på</p>
          <h2>Boligmarkedet på Costa Blanca</h2>
          <p>Følg de månedlige endringene, eller sammenlign konkrete boliger og priser. Hver serie har sin egen rolle.</p>
        </div>
        <div className="magazine-grid" style={{gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,310px),1fr))"}}>
          <article className="magazine-card">
            <Image className="magazine-cover-image" src="/assets/magasin-covers/ChatGPT-bilde 19. okt. 2026, 19_14_54-1.png" alt="Markedsanalyse over Costa Blanca med prisutvikling og kystlandskap" width={1200} height={760} quality={50} />
            <div className="magazine-body">
              <p className="magazine-meta">LØPENDE MARKEDSOPPDATERINGER</p>
              <h3>Markedsoppdatering Costa Blanca</h3>
              <p>Boligpriser, etterspørsel, renter, nye lover og utleieregler – med datoer, kilder og råd til kjøpere.</p>
              <div className="magazine-actions">
                <Link className="text-button" href="/magasin/markedsoppdatering-costa-blanca">Se månedlige markedsoppdateringer <ArrowRight size={16}/></Link>
              </div>
            </div>
          </article>
          <article className="magazine-card">
            <Image className="magazine-cover-image" src="/assets/magasin-covers/ChatGPT-bilde 19. okt. 2026, 19_14_55-2.png" alt="Sammenligning av ulike boliger og prisnivåer på Costa Blanca" width={1200} height={760} quality={50} />
            <div className="magazine-body">
              <p className="magazine-meta">KONKRETE BOLIGER OG PRISNIVÅER</p>
              <h3>Marked akkurat nå</h3>
              <p>Hva får du faktisk for pengene? Se daterte sammenligninger av boliger i Zen-katalogen og totalbudsjett.</p>
              <div className="magazine-actions">
                <Link className="text-button" href="/magasin/hva-far-du-for-pengene-costa-blanca-nord-na">Se konkrete boligpriser <ArrowRight size={16}/></Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">Magasin</p>
          <h2>Markedsoppdateringer, lokale nyheter og livet i Spania</h2>
          <p>
            Her publiserer vi innhold som støtter område- og markedskunnskap: prisutvikling, lokale endringer,
            nye prosjekter, hverdagsliv og andre redaksjonelle saker.
          </p>
        </div>

        <div className="magazine-grid">
          {magazineCmsArticles.map((article) => (
            <article className="magazine-card" key={article.slug}>
              <Image
                className="magazine-cover-image"
                src={getArticleCover(article.slug)}
                alt={`Forsidebilde for ${article.title}`}
                width={1200}
                height={760}
                quality={50}
              />
              <div className="magazine-body">
                <p className="magazine-meta">{formatDate(article.published_at || article.created_at)}</p>
                <h2>{article.title}</h2>
                <p>{article.summary}</p>
                <div className="magazine-actions">
                  <Link className="text-button" href={hrefForSlug(article.slug)}>
                    Les artikkel <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {evergreenFallbackArticles.map((article) => (
            <article className="magazine-card" key={article.slug}>
              <Image
                className="magazine-cover-image"
                src={getArticleCover(article.slug)}
                alt={`Forsidebilde for ${article.title}`}
                width={1200}
                height={760}
                quality={50}
              />
              <div className="magazine-body">
                <p className="magazine-meta">
                  {article.category === "Marked akkurat nå"
                    ? "Tidligere markedsøyeblikksbilde"
                    : article.category} · {new Intl.DateTimeFormat("nb-NO").format(new Date(article.date))}
                </p>
                <h2>{article.title}</h2>
                <p>{article.excerpt}</p>
                <div className="magazine-actions">
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <Clock size={15} /> {article.readingTime}
                  </span>
                  <Link className="text-button" href={articlePath(article)}>
                    Les artikkel <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <p className="eyebrow">Zen Corporate Homes</p>
          <h2>Guider for norske bedrifter og organisasjoner</h2>
          <p>
            Bedriftshytte, firmabolig, booking, drift, skatt, medlemsmodeller og beslutningsgrunnlag samlet på ett sted.
          </p>
        </div>
        <div className="magazine-grid">
          {corporateArticles.map((article) => (
            <article className="magazine-card" key={article.slug}>
              <Image
                className="magazine-cover-image"
                src={article.image || getArticleCover(article.slug)}
                alt={article.imageAlt}
                width={1200}
                height={760}
                quality={50}
              />
              <div className="magazine-body">
                <p className="magazine-meta">Zen Corporate Homes · {article.readingTime}</p>
                <h2>{article.title}</h2>
                <p>{article.excerpt}</p>
                <div className="magazine-actions">
                  <Link className="text-button" href={articlePath(article)}>
                    Les artikkel <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="center-action" style={{ marginTop: 32 }}>
          <Link className="contact-button" href="/bedriftshytte-spania/guider">
            Se Corporate-kunnskapssenter <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <section className="book-showcase">
        <div className="book-showcase-inner">
          <div className="book-showcase-heading">
            <p className="eyebrow">Let Me Guide You</p>
            <h2>Områdebøker for deg som vurderer bolig og liv i Spania</h2>
            <p>
              Praktiske områdeguider om hverdagsliv, kostnader, transport, nabolag og lokale valg. Bøkene kan
              kjøpes for 5 euro på books.freddybremseth.com.
            </p>
            <Link className="contact-button" href={`${booksUrl}/library`} target="_blank" rel="noreferrer">
              Se alle bøkene <ArrowRight size={18} />
            </Link>
          </div>

          <div className="book-grid">
            {bookGuides.map((book, index) => (
              <Link
                className={`book-card ${index === 0 ? "featured-book" : ""}`}
                href={bookUrl(book.slug)}
                target="_blank"
                rel="noreferrer"
                key={`${book.title}-${book.language}`}
              >
                <div className="book-cover-wrap">
                  <Image src={book.image} alt={`Cover for Let Me Guide You ${book.title}`} fill sizes="(max-width: 900px) 88vw, 330px" />
                </div>
                <div className="book-card-body">
                  <span>
                    <BookOpen size={14} /> {book.language}
                  </span>
                  <h3>{book.title}</h3>
                  <p>{book.description}</p>
                  <strong>Kjøpes for 5 euro</strong>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="contact-section" id="kontakt">
        <div>
          <p className="eyebrow">Vil du ha hjelp til å velge riktig?</p>
          <h2>Få en personlig område- og kjøpsvurdering</h2>
          <p>
            Vi kan hjelpe deg å sortere områder, budsjett, risiko og neste steg før du bruker tid på visninger.
          </p>
        </div>
        <Link className="contact-button" href="/booking">
          Kontakt oss <ArrowRight size={18} />
        </Link>
      </section>
      <Footer />
    </main>
  );
}
