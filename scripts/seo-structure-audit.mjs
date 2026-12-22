import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
const configSource = fs.readFileSync("next.config.ts", "utf8").replaceAll("import.meta.dirname", "process.cwd()");
const configJs = ts.transpileModule(configSource, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { default: loadedConfig } = await import(`data:text/javascript;base64,${Buffer.from(configJs).toString("base64")}`);
const redirects = await loadedConfig.redirects();
const hasRedirect = (source, destination) => redirects.some(r => r.source === source && r.destination === destination && r.permanent);

const root = process.cwd();
const errors = [];

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function requireText(file, text, reason) {
  const content = read(file);
  if (!content.includes(text)) {
    errors.push(`${file}: missing ${reason}: ${text}`);
  }
}

const cornerstone = "src/app/guide/kjope-bolig-i-spania/page.tsx";
const cornerstoneLinks = [
  "/magasin/hvorfor-god-eiendomsradgiver-er-viktig",
  "/guide/omradeguide-eiendomskjop-i-spania",
  "/eiendommer",
  "/magasin/idealista-finn-ikke-alltid-til-a-stole-pa",
  "/om-oss",
  "/visningstur",
  "/guide/juridiske-fallgruver-boligkjop-spania",
  "/guide/nie-skattenummer-spania",
  "/kundeomtaler",
  "/kjopsprosessen",
  "/booking",
];
for (const href of cornerstoneLinks) {
  // Preserve the buying-guide conversion attribution while checking the booking destination.
  if (href === "/booking" && read(cornerstone).includes('href="/booking?guide_origin=buying_guide"')) continue;
  requireText(cornerstone, `href="${href}"`, "Erlend cornerstone internal link");
}

const buyingProcess = "src/app/kjopsprosessen/page.tsx";
for (const href of [
  "/guide/kjope-bolig-i-spania",
  "/guide/boliglan-spansk-bank-nordmenn",
  "/guide/nie-skattenummer-spania",
  "/guide/juridiske-fallgruver-boligkjop-spania",
  "/guide/nybygg-i-spania",
  "/omrader",
  "/booking",
]) {
  requireText(buyingProcess, `href="${href}"`, "buying-process customer-journey internal link");
}
const buyingProcessContent = read(buyingProcess);
if (
  buyingProcessContent.includes('aria-label="Roller og neste steg i boligkjøpet"') ||
  buyingProcessContent.includes('Hva gjør <span className="human-name">Zen Eco Homes</span>') ||
  buyingProcessContent.includes("Hvem gjør hva når du kjøper bolig i Spania?") ||
  buyingProcessContent.includes("Hva er forskjellen på denne siden og guiden")
) {
  errors.push(`${buyingProcess}: removed roles/next-steps section or its cards have been reintroduced`);
}
if (fs.existsSync(path.join(root, "src/app/kjopsprosess/page.tsx"))) {
  errors.push("src/app/kjopsprosess/page.tsx: redirected legacy buying-process hub must not remain as duplicate content");
}
if (!hasRedirect("/kjopsprosess", "/kjopsprosessen")) {
  errors.push("next.config.ts: missing legacy /kjopsprosess -> /kjopsprosessen redirect");
}

const editorialArticle = "src/lib/magazine.ts";
requireText(editorialArticle, 'slug: "det-du-ikke-ser-i-boligannonsen"', "area-first editorial article");
requireText(editorialArticle, 'author: { name: "Freddy Bremseth", href: "/om-oss/freddy" }', "linked Freddy author on editorial article");
const articleViewForEditorial = "src/components/ArticleView.tsx";
requireText(articleViewForEditorial, 'article.slug === "det-du-ikke-ser-i-boligannonsen"', "inline editorial links must render in article paragraphs");
for (const href of ["/omrader", "/guide/kjope-bolig-i-spania", "/guide/juridiske-fallgruver-boligkjop-spania", "/guide/lopende-kostnader-eie-bolig-spania", "/visningstur", "/eiendommer"]) {
  requireText(editorialArticle, `|${href}]]`, "editorial article contextual in-text link");
}

const advisorArticle = "src/lib/magazine.ts";
requireText(advisorArticle, '"slug": "hvorfor-god-eiendomsradgiver-er-viktig"', "property advisor article");
requireText(advisorArticle, '"updated": "2026-10-15"', "advisor article review date");
requireText(advisorArticle, '"href": "/om-freddy"', "advisor article linked author");
requireText(articleViewForEditorial, 'article.slug === "hvorfor-god-eiendomsradgiver-er-viktig"', "advisor article contextual inline links");
for (const href of ["/omrader", "/magasin/det-du-ikke-ser-i-boligannonsen", "/guide/juridiske-fallgruver-boligkjop-spania", "/kjopsprosessen", "/visningstur", "/om-freddy"]) {
  requireText(advisorArticle, `|${href}]]`, "advisor article contextual link");
}
for (const source of ["https://sede.registradores.org/site/propiedad?lang=es", "https://sede.gva.es/es/detall-tramit?id_proc=G22848"]) {
  requireText(advisorArticle, source, "advisor article official source");
}

const portalsArticle = "src/lib/magazine.ts";
requireText(portalsArticle, '"slug": "idealista-finn-ikke-alltid-til-a-stole-pa"', "portal listings and duplicates article");
requireText(portalsArticle, '"updated": "2026-10-15"', "portal article revision date");
requireText(articleViewForEditorial, 'article.slug === "idealista-finn-ikke-alltid-til-a-stole-pa"', "portal article inline link rendering");
for (const href of ["/magasin/hvorfor-god-eiendomsradgiver-er-viktig", "/magasin/det-du-ikke-ser-i-boligannonsen", "/visningstur", "/eiendommer", "/guide/kjope-bolig-i-spania"]) {
  requireText(portalsArticle, `|${href}]]`, "portal article contextual links");
}
for (const source of ["https://www.idealista.com/tools/centrodeayuda/articulos/control-duplicados/", "https://www.finn.no/eiendom/prisoversikt/2026"]) {
  requireText(portalsArticle, source, "portal article independent source");
}


const mergedBudgetSlug = "/magasin/hva-far-du-for-4-6-8-10-millioner-costa-blanca";
const removedBudgetSlug = "/magasin/bolig-500000-euro-totalbudsjett-spania";
if (!hasRedirect(removedBudgetSlug, mergedBudgetSlug)) {
  errors.push("next.config.ts: missing permanent article consolidation redirect");
}
const budgetArticleSource = read("src/lib/magazine.ts");
if (budgetArticleSource.includes('slug: "bolig-500000-euro-totalbudsjett-spania"') ||
    budgetArticleSource.includes('"slug": "bolig-500000-euro-totalbudsjett-spania"')) {
  errors.push("src/lib/magazine.ts: duplicate 500k budget article must be removed");
}
for (const required of [
  '"slug": "hva-far-du-for-4-6-8-10-millioner-costa-blanca"',
  '"updated": "2026-10-15"',
  "500 000 euro",
  "9 % ITP",
  "1,4 % AJD",
  "552 500",
  "564 500",
  "https://www.boe.es/buscar/doc.php?id=BOE-A-2025-11959",
  "https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-inmobiliarias/compro-vivienda-tengo-que-pagar-itp.html",
]) {
  requireText("src/lib/magazine.ts", required, "consolidated NOK budget and 500k euro buyer article");
}
requireText(articleViewForEditorial, 'article.slug === "hva-far-du-for-4-6-8-10-millioner-costa-blanca"', "consolidated budget calculator and inline links");
if (read("src/app/magasin/page.tsx").includes(removedBudgetSlug) ||
    read(articleViewForEditorial).includes(removedBudgetSlug)) {
  errors.push("article or magazine view: internal link still points to removed budget article");
}
requireText("src/app/magasin/page.tsx", `${mergedBudgetSlug}#boligbudsjett-kalkulator`, "magazine hero calculator link on merged article");

const plotGuideSource = "src/lib/content.ts";
requireText(plotGuideSource, '"slug": "guide-tomtekjop-bygging-i-spania"', "land buying and construction evergreen guide");
requireText(plotGuideSource, '"updated": "2026-10-18"', "land buying guide update date");
requireText(plotGuideSource, '"href": "/om-oss/freddy"', "land guide author attribution");
requireText(articleViewForEditorial, 'article.slug === "guide-tomtekjop-bygging-i-spania"', "land guide real contextual links");
for (const link of [
  "/guide/kjope-bolig-i-spania",
  "/guide/juridiske-fallgruver-boligkjop-spania",
  "/omrader/innlandet/pinoso",
  "/booking",
]) {
  requireText(plotGuideSource, link, "plot buying journey link");
}
for (const source of [
  "https://www.boe.es/buscar/act.php?id=DOGV-r-2021-90283",
  "https://sede.registradores.org/site/propiedad?lang=es",
  "https://www.chj.es/es-es/ciudadano/tramitesysolicitudes/Paginas/registrodeaguas.aspx",
  "https://www.boe.es/buscar/act.php?id=BOE-A-2004-4214",
]) {
  requireText(plotGuideSource, source, "verified official land guide source");
}
for (const principle of ["10 000 m²", "2 %", "suelo urbanizable", "prefabrikkert", "nota simple"]) {
  requireText(plotGuideSource, principle, "land guide practical building restrictions");
}

// Article tables must fit their content column without horizontal scrolling.
// The plot-buying guide has three long text columns; other guides also benefit.
const articleTableCSS = read("src/app/globals.css").split("/* ── Artikkeltabeller")[1]?.split("/* ── Boligvurdering")[0];
if (!articleTableCSS ||
    !articleTableCSS.includes("table-layout: fixed;") ||
    !articleTableCSS.includes("overflow-x: visible;") ||
    !articleTableCSS.includes("overflow-wrap: anywhere;") ||
    !articleTableCSS.includes("container: article-table / inline-size;") ||
    !articleTableCSS.includes("@container article-table (max-width: 760px)") ||
    articleTableCSS.includes("overflow-x: auto;")) {
  errors.push("src/app/globals.css: article tables must wrap columns and use cards on narrow containers without horizontal scroll");
}
requireText("src/components/ArticleView.tsx", 'className="article-table-cards"', "accessible mobile row cards for article tables");

const properties = "src/app/eiendommer/page.tsx";
for (const href of ["/omrader", "/guide/kjope-bolig-i-spania", "/kjopsprosessen", "/visningstur"]) {
  requireText(properties, `href="${href}"`, "property-list internal link");
}
requireText(properties, "<BuyerMatchQuiz", "Boligmatch on /eiendommer");
{
  const propertyContent = read(properties);
  const pageSizeMatch = propertyContent.match(/const pageSize = (\d+);/);
  const pageSize = pageSizeMatch ? Number(pageSizeMatch[1]) : NaN;
  if (!Number.isFinite(pageSize) || pageSize < 1 || pageSize > 24) {
    errors.push(`${properties}: property pagination must be between 1 and 24 items per page (found ${pageSizeMatch?.[1] || "none"})`);
  }
}

const home = read("src/app/page.tsx");
if (home.includes("<video")) {
  errors.push("src/app/page.tsx: autoplay/video hero returned; use optimized image hero for LCP/performance");
}
requireText("src/app/page.tsx", 'className="hero-video"', "optimized homepage hero asset");

const nav = "src/lib/i18n.ts";
for (const text of [
  'label: "Boliger"',
  'label: "Områder"',
  'label: "Bedrift"',
  'label: "Om oss"',
  'label: "Meny"',
  'label: "Kundeomtaler"',
  'label: "Visningstur"',
  'label: "Slik hjelper vi deg"',
  'label: "Guide"',
  'label: "Magasin"',
  'label: "Min side"',
  'label: "Keyholding"',
  'label: "Få rådgivning"',
]) {
  requireText(nav, text, "approved Norwegian navigation structure");
}


// Keep the localized desktop/mobile navigation aligned with the approved Norwegian IA.
for (const text of [
  'label: "Properties"',
  'label: "Areas"',
  'label: "Corporate"',
  'label: "About us"',
  'label: "Menu"',
  'label: "Get advice"',
  'label: "Immobilien"',
  'label: "Regionen"',
  'label: "Unternehmen"',
  'label: "Über uns"',
  'label: "Menü"',
  'label: "Beratung erhalten"',
  'label: "Propiedades"',
  'label: "Zonas"',
  'label: "Empresas"',
  'label: "Sobre nosotros"',
  'label: "Menú"',
  'label: "Solicitar asesoramiento"',
]) {
  requireText(nav, text, "localized navigation parity");
}


// Localized menus must point to localized destinations, not Norwegian fallbacks.
for (const text of [
  'href: "/en/about-us"',
  'href: "/en/client-reviews"',
  'href: "/en/viewing-trip"',
  'href: "/en/corporate"',
  'href: "/en/corporate/guides"',
  'href: "/en/corporate/partners"',
  'href: "/en/magazine"',
  'href: "/de/ueber-uns"',
  'href: "/de/kundenstimmen"',
  'href: "/de/besichtigungsreise"',
  'href: "/de/unternehmen"',
  'href: "/de/unternehmen/ratgeber"',
  'href: "/de/unternehmen/partner"',
  'href: "/de/magazin"',
  'href: "/es/sobre-nosotros"',
  'href: "/es/opiniones-clientes"',
  'href: "/es/viaje-de-visitas"',
  'href: "/es/empresas"',
  'href: "/es/empresas/guias"',
  'href: "/es/empresas/colaboradores"',
  'href: "/es/revista"',
]) {
  requireText(nav, text, "localized menu destination");
}

requireText("src/components/SiteHeader.tsx", "<Breadcrumbs locale={locale}", "shared visible breadcrumbs");
requireText("src/components/Breadcrumbs.tsx", 'path === "kjopsprosess" ? "kjopsprosessen"', "canonical buying-process breadcrumb parent");
requireText("src/app/properties-v2.css", "Preserve every hierarchy level on narrow screens", "mobile breadcrumb hierarchy");
if (/\.global-breadcrumbs\s+li[^{}]*\{[^}]*display\s*:\s*none\b/.test(read("src/app/properties-v2.css"))) {
  errors.push("src/app/properties-v2.css: breadcrumb levels must not be hidden on mobile");
}
requireText("src/components/SeoLandingView.tsx", 'name: "Guide", item:', "guide landing breadcrumb schema parent");
requireText(properties, '"@type": "CollectionPage"', "CollectionPage schema on /eiendommer");
requireText(properties, '"@type": "BreadcrumbList"', "BreadcrumbList schema on /eiendommer");

const magazinePage = "src/app/magasin/page.tsx";
requireText(magazinePage, "!articleSilo(article)", "Magazine editorial-only fallback separation");
const guidePage = "src/app/guide/page.tsx";
requireText(guidePage, 'articlesInSilo("guide")', "Guide silo article collection");

const nextConfig = "next.config.ts";
const config = read(nextConfig);

const literalRedirects = [
  ["/nybygg-costa-blanca", "/guide/nybygg-i-spania"],
  ["/nybygg-i-spania", "/guide/nybygg-i-spania"],
  ["/om-freddy", "/om-oss/freddy"],
  ["/inland", "/omrader/innlandet"],
  ["/tomter", "/omrader/innlandet/tomter"],
  ["/kjopsprosess/kjopsprosess-bolig-i-spania", "/guide/kjope-bolig-i-spania"],
  ["/guide/flytte-til-spania-som-pensjonist", "/guide/flytte-til-spania"],
  ["/guide/flytte-til-spania-pensjonist", "/guide/flytte-til-spania"],
];
for (const [source, destination] of literalRedirects) {
  if (!hasRedirect(source, destination)) {
    errors.push(`${nextConfig}: missing redirect ${source} -> ${destination}`);
  }
}

for (const [source, destination] of [
  ["/magasin/flytte-til-spania-som-pensjonist", "/guide/flytte-til-spania"],
  ["/magasin/flytte-til-spania-pensjonist", "/guide/flytte-til-spania"],
  ["/kjopsprosess/flytte-til-spania-som-pensjonist", "/guide/flytte-til-spania"],
  ["/kjopsprosess/flytte-til-spania-pensjonist", "/guide/flytte-til-spania"],
  ["/flytte-til-spania-som-pensjonist", "/guide/flytte-til-spania"],
  ["/flytte-til-spania-pensjonist", "/guide/flytte-til-spania"],
  ["/kjopsprosess/finansiering-notar-nie-boligkjop-spania", "/guide/finansiere-bolig-i-spania"],
  ["/kjopsprosess/omkostninger-nybygg-spania", "/guide/nybygg-i-spania"],
  ["/kjopsprosess/bankgaranti-nybygg-spania", "/guide/nybygg-i-spania"],
  ["/guide/nybygg-finestrat-omradeguide", "/omrader/costa-blanca-nord/finestrat"],
  ["/guide/innlandet-finca-olivengard-spania", "/omrader/innlandet"],
  ["/guide/energieffektive-nybygg-spania", "/guide/nybygg-i-spania"],
  ["/guide/kjop-bolig-i-spania-na-eller-vente", "/magasin/kjop-bolig-i-spania-na-eller-vente"],
]) {
  if (!hasRedirect(source, destination)) {
    errors.push(`${nextConfig}: missing consolidation redirect ${source} -> ${destination}`);
  }
}

const articleView = "src/components/ArticleView.tsx";
requireText(articleView, 'href: "/om-oss/freddy"', "guide author profile mapping");
requireText(articleView, "Sist oppdatert", "visible updated date");
requireText(articleView, '"@type": "BreadcrumbList"', "breadcrumb structured data on articles");

// Every active guide article should participate in the contextual internal-link
// cluster. The retired old buying-process article is intentionally excluded.
const magazine = read("src/lib/magazine.ts");
const articleViewContent = read(articleView);
const siloBlockStart = magazine.indexOf("const SILO_BY_SLUG");
const siloBlockEnd = magazine.indexOf("export function articleSilo");
const siloBlock = magazine.slice(siloBlockStart, siloBlockEnd);
const guideSlugs = [...siloBlock.matchAll(/"([^"]+)":\s*"guide"/g)].map((match) => match[1]);
const retiredGuideSlugs = new Set(["kjopsprosess-bolig-i-spania"]);

for (const slug of guideSlugs) {
  if (retiredGuideSlugs.has(slug)) continue;
  if (!articleViewContent.includes(`"${slug}": [`)) {
    errors.push(`${articleView}: active guide "${slug}" lacks contextual internal-link rules`);
  }
}

// Financial-guide cluster: important Erlend URLs must stay distinct and live.
// Contextual links depend on section headings, so heading edits must never
// silently remove links from the rendered article.
const financeRoutes = [
  "/guide/kjope-bolig-i-spania",
  "/guide/finansiere-bolig-i-spania",
  "/guide/boliglan-spansk-bank-nordmenn",
  "/guide/spansk-bankkonto-valutaveksling",
];
for (const url of financeRoutes.slice(1)) {
  if (!articleViewContent.includes(`href: "${url}"`) &&
      !read(cornerstone).includes(`href="${url}"`)) {
    errors.push(`Financial-guide cluster: missing discoverable contextual link to ${url}`);
  }
}
if (!read("next.config.ts").includes('source: "/magasin/lan-i-norge-eller-spania-boligkjop",\n        destination: "/guide/finansiere-bolig-i-spania",\n        statusCode: 301')) {
  errors.push("Financial-guide cluster: retired comparison article must use an explicit HTTP 301 redirect to the finance guide");
}
if (read("src/lib/content.ts").includes('href: "/guide/finansiering-notar-nie-boligkjop-spania"')) {
  errors.push("src/lib/content.ts: stale finance URL must point to /guide/finansiere-bolig-i-spania");
}

function articleSectionHeadings(source, slug) {
  // Article records can be authored as TS object literals or JSON-style objects.
  const start = source.search(new RegExp('(?:slug|"slug")\\s*:\\s*"' + slug + '"'));
  if (start < 0) return [];
  const next = source.slice(start + slug.length + 10).search(/\n  \{\n\s*(?:slug|"slug")\s*:/);
  const end = next >= 0 ? start + slug.length + 10 + next : undefined;
  const article = source.slice(start, end);
  return [...article.matchAll(/(?:heading|"heading")\s*:\s*"([^"]+)"/g)]
    .map((match) => match[1].toLowerCase());
}

function contextualRulesForSlug(source, blockName, slug) {
  const blockStart = source.indexOf(`const ${blockName}`);
  if (blockStart < 0) return [];
  const entryStart = source.indexOf(`  "${slug}": [`, blockStart);
  if (entryStart < 0) return [];
  const nextEntry = source.indexOf('\n  "', entryStart + 5);
  const entryEnd = nextEntry > entryStart ? nextEntry : source.indexOf("\n};", entryStart);
  const entry = source.slice(entryStart, entryEnd > entryStart ? entryEnd : undefined);
  return [...entry.matchAll(/headingIncludes: "([^"]+)"/g)].map((match) => match[1]);
}

const financeContent = read("src/lib/content.ts");
for (const slug of [
  "finansiere-bolig-i-spania",
  "boliglan-spansk-bank-nordmenn",
  "spansk-bankkonto-valutaveksling",
  "utleie-inntektspotensial-bolig-spania",
]) {
  const headings = articleSectionHeadings(financeContent, slug);
  const rules = contextualRulesForSlug(articleViewContent, "CONTEXTUAL_GUIDE_LINKS", slug);
  if (!headings.length || !rules.length) {
    errors.push(`Financial-guide cluster: missing headings or contextual rules for ${slug}`);
  }
  for (const rule of rules) {
    if (!headings.some((heading) => heading.includes(rule.toLowerCase()))) {
      errors.push(`Financial-guide cluster: dead contextual heading rule "${rule}" for ${slug}`);
    }
  }
}

// Legal due-diligence guide must retain its established SEO URL and contextual
// links as article sections evolve. This protects the user-facing guide cluster.
{
  const slug = "juridiske-fallgruver-boligkjop-spania";
  const headings = articleSectionHeadings(financeContent, slug);
  const rules = contextualRulesForSlug(articleViewContent, "CONTEXTUAL_GUIDE_LINKS", slug);
  const requiredHeadings = [
    "De viktigste dokumentene",
    "Fallgruve 2",
    "Fallgruve 3",
    "Fallgruve 4",
    "Fallgruve 6",
    "Fallgruve 7",
    "Fallgruve 8",
    "Hvem gjør hva",
  ];
  if (!financeContent.includes(`slug: "${slug}"`) || headings.length < 8) {
    errors.push("Legal guide: canonical article missing or unexpectedly short");
  }
  for (const phrase of requiredHeadings) {
    if (!headings.some(heading => heading.includes(phrase.toLowerCase()))) {
      errors.push(`Legal guide: missing section "${phrase}"`);
    }
  }
  for (const rule of rules) {
    if (!headings.some(heading => heading.includes(rule.toLowerCase()))) {
      errors.push(`Legal guide: dead contextual heading rule "${rule}"`);
    }
  }
  for (const href of [
    "/guide/juridiske-fallgruver-boligkjop-spania",
    "/guide/kjope-bolig-i-spania",
  ]) {
    if (href === "/guide/juridiske-fallgruver-boligkjop-spania") {
      requireText(cornerstone, `href="${href}"`, "pillar to legal due diligence guide");
    } else if (!articleViewContent.includes(`href: "${href}"`)) {
      errors.push(`Legal guide: expected contextual link to ${href}`);
    }
  }
  for (const href of [
    "https://sede.registradores.org/site/propiedad",
    "https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763",
    "https://www.boe.es/buscar/act.php?id=BOE-A-1960-10906",
  ]) {
    if (!articleViewContent.includes(`href: "${href}"`)) {
      errors.push(`Legal guide: missing official reference ${href}`);
    }
  }
}

// Corporate article routing integrity: every published Corporate article must
// resolve under /bedriftshytte-spania, be unique, and have a legacy /magasin redirect.
const magazineRouting = read("src/lib/magazine.ts");
if (!magazineRouting.includes("return silo ? SILO_META[silo].href : \"/magasin\";")) {
  errors.push("src/lib/magazine.ts: articleBasePath must use canonical SILO_META hrefs so Corporate articles resolve under /bedriftshytte-spania");
}
if (!hasRedirect("/corporate/:slug", "/bedriftshytte-spania/:slug")) {
  errors.push("next.config.ts: missing legacy Corporate redirect /corporate/:slug -> /bedriftshytte-spania/:slug");
}

const corporateContent = read("src/lib/corporate-content.ts");
const corporateRoute = "src/app/bedriftshytte-spania/[slug]/page.tsx";
const corporateSlugs = [...corporateContent.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]);
const duplicateCorporateSlugs = corporateSlugs.filter((slug, index) => corporateSlugs.indexOf(slug) !== index);

if (duplicateCorporateSlugs.length) {
  errors.push(`src/lib/corporate-content.ts: duplicate Corporate article slugs: ${[...new Set(duplicateCorporateSlugs)].join(", ")}`);
}
if (corporateSlugs.length !== 10) {
  errors.push(`src/lib/corporate-content.ts: expected 10 consolidated Corporate cornerstone articles, found ${corporateSlugs.length}`);
}
for (const requiredSlug of [
  "hva-er-en-bedriftshytte-i-spania",
  "bedriftshytte-mot-hotell-og-leie",
  "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
]) {
  if (!corporateSlugs.includes(requiredSlug)) {
    errors.push(`src/lib/corporate-content.ts: missing related Corporate article "${requiredSlug}"`);
  }
}
requireText(corporateRoute, 'articlesInSilo("corporate")', "Corporate dynamic route static params");
requireText(corporateRoute, 'articleSilo(article) !== "corporate"', "Corporate route silo guard");

for (const slug of corporateSlugs) {
  const source = `/magasin/${slug}`;
  const destination = `/bedriftshytte-spania/${slug}`;
  if (!hasRedirect(source, destination)) {
    errors.push(`${nextConfig}: missing Corporate legacy redirect ${source} -> ${destination}`);
  }
}

const corporateGuideHub = read("src/app/bedriftshytte-spania/guider/page.tsx");
const mergedCorporateTargets = {
  "alicante-eller-valencia-flyplass-bedriftshytte": "hvilken-bolig-passer-som-bedriftshytte",
  "bedriftsvilla-eller-ansattleilighet": "hvilken-bolig-passer-som-bedriftshytte",
  "bedriftshytte-for-25-ansatte": "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
  "bedriftshytte-for-100-ansatte": "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
  "drifte-bedriftshytte-i-spania-fra-norge": "vedlikehold-nokkelhold-og-rengjoring-bedriftshytte",
  "nybygg-eller-bruktbolig-som-bedriftshytte": "hvilken-bolig-passer-som-bedriftshytte",
  "hvor-mange-kan-dele-en-bedriftshytte": "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
  "costa-blanca-nord-eller-sor-bedriftshytte": "hvilken-bolig-passer-som-bedriftshytte",
  "fem-feil-ved-kjop-av-bedriftshytte-i-spania": "slik-presenterer-du-bedriftshytte-for-styret",
  "rettferdig-bookingsystem-for-bedriftshytte": "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
  "bedriftshytte-som-langsiktig-ansattgode": "kan-ansatte-bruke-bedriftseid-bolig-i-spania",
  "corporate-home-assessment-bedriftsvurdering": "slik-presenterer-du-bedriftshytte-for-styret",
  "firmabolig-for-ledersamlinger-og-team": "fem-mater-bedrifter-kan-bruke-bolig-costa-blanca",
  "delt-bedriftshytte-for-flere-virksomheter": "medlemsbolig-i-spania-for-foreninger",
  "ledersamling-avdelingsreise-spania-hotell-eller-bedriftshytte": "bedriftshytte-mot-hotell-og-leie",
  "slik-beregner-cfo-hotellalternativ-bedriftshytte": "bedriftshytte-mot-hotell-og-leie",
  "bedriftshytte-styre-ledelse-avdelingsreiser-krav": "hvilken-bolig-passer-som-bedriftshytte",
  "arsbudsjett-bedriftshytte-spania": "bedriftshytte-mot-hotell-og-leie",
  "prisvekst-bolig-spania-business-case-bedriftshytte": "bedriftshytte-mot-hotell-og-leie",
  "feriebruk-vs-bedriftsbruk-firmabolig-spania": "fem-mater-bedrifter-kan-bruke-bolig-costa-blanca",
  "beslutningsnotat-bedriftshytte-spania-mal": "slik-presenterer-du-bedriftshytte-for-styret",
  "bedriftshytte-alternativ-hotell-gjentatte-samlinger": "bedriftshytte-mot-hotell-og-leie",
  "storrelse-bolig-styre-teamsamlinger": "hvilken-bolig-passer-som-bedriftshytte",
  "kombinere-ansattgode-bedriftsbruk-samme-bolig": "fem-mater-bedrifter-kan-bruke-bolig-costa-blanca",
  "regnskapsforer-sporsmal-selskap-kjope-bolig-spania": "kjop-av-bolig-gjennom-selskap-i-spania",
  "partnerprosess-introduksjon-til-kjop": "partnerguide-introdusere-zen-corporate-homes",
};

for (const [retiredSlug, targetSlug] of Object.entries(mergedCorporateTargets)) {
  if (corporateContent.includes(`slug: "${retiredSlug}"`)) {
    errors.push(`src/lib/corporate-content.ts: retired Corporate article still active: ${retiredSlug}`);
  }
  if (corporateGuideHub.includes(`"${retiredSlug}"`)) {
    errors.push(`src/app/bedriftshytte-spania/guider/page.tsx: retired Corporate article still listed: ${retiredSlug}`);
  }
  requireText(nextConfig, `"${retiredSlug}": "${targetSlug}"`, "Corporate consolidation redirect map");
}

const booking = "src/app/booking/page.tsx";
requireText(booking, 'params.type === "infomote"', "info-meeting interest flow");
requireText(booking, 'variant="simple"', "low-friction booking form");
requireText("src/components/ContactForm.tsx", '"full" | "compact" | "simple"', "simple contact-form variant");

const llms = "public/llms.txt";
for (const text of [
  "[Kjøpe bolig i Spania]",
  "[Nybygg i Spania]",
  "[Alle guider]",
  "[Visningstur]",
]) {
  requireText(llms, text, "machine-readable guide hierarchy");
}

const footer = "src/components/Footer.tsx";
if (read(footer).includes("<form")) {
  errors.push(`${footer}: footer must not contain contact/booking forms`);
}
for (const text of [
  'title: "Boliger og områder"',
  'title: "Kjøpe bolig"',
  'title: "Om Zen Eco Homes"',
  'title: "Kontakt"',
  'href="/personvern"',
  'href="/informasjonskapsler"',
  "instagram.com/zenecohomesspain",
  "youtube.com/@ZenEcoHomes",
]) {
  requireText(footer, text, "footer/trust structure");
}

const sitemap = "src/app/sitemap.ts";
for (const route of [
  '"/eiendommer"',
  '"/omrader"',
  '"/guide/kjope-bolig-i-spania"',
  '"/kjopsprosessen"',
  '"/visningstur"',
  '"/booking"',
  '"/kundeomtaler"',
  '"/om-oss"',
  '"/magasin"',
  '"/bedriftshytte-spania"',
  '"/personvern"',
  '"/informasjonskapsler"',
  '"/omrader/innlandet/tomter"',
]) {
  requireText(sitemap, route, "Erlend sitemap route");
}

// Min side is intentionally noindex and therefore should not be in the XML sitemap,
// but it must remain discoverable to users from the footer.
requireText("src/app/min-side/page.tsx", "robots: { index: false", "noindex on private portal");
requireText(footer, 'href: "/min-side"', "Min side footer link");

if (errors.length) {
  console.error("\nSEO structure audit failed:\n");
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log("SEO structure audit passed: Erlend IA, redirects and key internal links are intact.");
