import { areaProfileSlug } from "@/lib/areaRoutes";

/** RealtyFlows redaksjonelle norske tekst-objekt (fra property-editorial-pipelinen). */
export type EditorialNo = {
  headline_no?: string;
  intro_no?: string;
  bullets_no?: string[];
  orientation_no?: string;
  model?: string;
  generation_mode?: string;
};

/**
 * Bygger ferdig norsk redaksjonell beskrivelse fra editorial_no (objekt eller
 * JSON-streng). Returnerer tom streng hvis den ikke finnes eller er tom.
 * Ren template-fallback uten reell prosa (kun bar intro, ingen punkter) slippes
 * IKKE gjennom – da faller vi heller tilbake til rå feed-tekst.
 */
export function buildEditorialDescription(value: EditorialNo | string | null | undefined): string {
  if (!value) return "";
  let obj: EditorialNo | null = null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return "";
    try {
      obj = JSON.parse(trimmed) as EditorialNo;
    } catch {
      // Ikke et JSON-objekt – behandle strengen som ferdig tekst.
      return trimmed;
    }
  } else if (typeof value === "object") {
    obj = value;
  }
  if (!obj) return "";

  const intro = typeof obj.intro_no === "string" ? obj.intro_no.trim() : "";
  const bullets = Array.isArray(obj.bullets_no)
    ? obj.bullets_no.filter((b) => typeof b === "string" && b.trim()).map((b) => `• ${b.trim()}`)
    : [];

  // Kun bar template-fallback (ingen punkter + veldig kort intro) → ikke bruk.
  if (obj.generation_mode === "template" && bullets.length === 0 && intro.length < 60) return "";
  return [intro, bullets.join("\n")].filter(Boolean).join("\n\n").trim();
}

export type Property = {
  id?: string;
  ref?: string;
  external_id?: string;
  title?: string;
  title_no?: string;
  title_en?: string;
  title_de?: string;
  title_es?: string;
  title_fr?: string;
  title_ru?: string;
  description?: string;
  description_no?: string;
  description_en?: string;
  description_de?: string;
  description_es?: string;
  description_fr?: string;
  description_ru?: string;
  marketing_description?: string;
  marketing_description_no?: string;
  marketing_description_en?: string;
  marketing_description_de?: string;
  // RealtyFlow redaksjonell normalisering (norsk faktabasert tekst). editorial_no
  // er den autoritative normaliserte beskrivelsen (strukturert objekt), mens
  // source_description er rå feed-tekst som aldri overskrives. Se realtyflow-pro
  // sin property-editorial-pipeline.
  editorial_no?: EditorialNo | string | null;
  editorial_no_approved?: boolean | null;
  source_description?: string | null;
  amenities_no?: string[] | string | null;
  expected_completion_source?: string | null;
  expected_completion_manual?: string | null;
  // Deterministisk SEO-metadata fra RealtyFlow-editorial-pipelinen (uten branding).
  meta_title_no?: string | null;
  meta_description_no?: string | null;
  location?: string;
  town?: string;
  price?: number;
  bedrooms?: number;
  bathrooms?: number;
  built_area?: number;
  area?: number;
  plot_size?: number;
  terrace_size?: number;
  primary_image?: string;
  image_path?: string;
  gallery?: string[];
  floorplans?: string[];
  images_json?: string | string[];
  property_type?: string;
  property_type_no?: string;
  property_type_en?: string;
  property_type_de?: string;
  type?: string;
  type_no?: string;
  type_en?: string;
  type_de?: string;
  pool?: boolean;
  energy_rating?: string;
  status?: string;
  updated_at?: string | null;
  updatedAt?: string | null;
  region?: string;
  show_on_website?: boolean | null;
  website_visible?: boolean | null;
  translations?: unknown;
};

/** The public catalogue, individual detail pages and sitemap must agree.
 * RealtyFlow's missing status is tolerated for older/imported records, while
 * an explicit non-available status or visibility flag hides the listing.
 */
export function isPubliclyAvailableProperty(property: Property): boolean {
  if (property.show_on_website === false || property.website_visible === false) return false;
  const status = normalizeSearchText(String(property.status || "").trim());
  return !status || ["tilgjengelig", "available", "active", "for sale", "en venta", "disponible"].includes(status);
}

export type PropertyLocale = "no" | "de" | "en";

export type RegionKey = "costa-blanca-nord" | "costa-blanca-sor" | "costa-calida" | "costa-de-almeria" | "innlandet";

export type AreaProfile = {
  id?: string;
  brand_id?: string;
  name: string;
  slug?: string;
  country?: string | null;
  region?: string | null;
  hero_blurb?: string | null;
  description?: string | null;
  highlights?: string[] | null;
  climate?: string | null;
  lifestyle?: string | null;
  photo_url?: string | null;
  show_on_website?: boolean | null;
  website_visible?: boolean | null;
  is_public?: boolean | null;
  published?: boolean | null;
};

export type LandPlot = {
  id?: string;
  plot_number?: string;
  plotNumber?: string;
  area?: number;
  price?: number;
  location?: string;
  municipality?: string;
  zoning?: string;
  water?: boolean;
  electricity?: boolean;
  slope?: string;
  road_access?: boolean;
  roadAccess?: boolean;
  notes?: string;
  lat?: number;
  lng?: number;
  source?: string;
};

export type LeadPayload = {
  name: string;
  email: string;
  phone?: string;
  preferred_area?: string;
  budget?: string;
  property_type?: string;
  bedrooms?: string;
  timeline?: string;
  purchase_goal?: string;
  financing_status?: string;
  spain_experience?: string;
  next_step?: string;
  dream?: string;
  goal?: string;
  priority?: string;
  lifestyle?: string;
  airport?: string;
  rental?: string;
  message?: string;
  source?: string;
  property_ref?: string;
  property_title?: string;
  request_type?: string;
  organization_name?: string;
  organization_type?: string;
  contact_role?: string;
  user_count?: string;
  corporate_model?: string;
  corporate_needs?: string;
  calculator_context?: unknown;
  submission_id?: string;
  partner_type?: string;
  partnership_interest?: string;
  referral_partner_id?: string;
  page_url?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
};

const REALTYFLOW_BASE = process.env.REALTYFLOW_BASE_URL || "https://realtyflow.chatgenius.pro";
const PROPERTY_CACHE_SECONDS = 300;
const PROPERTY_FETCH_TIMEOUT_MS = 8000;

export function normalizeSearchText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Normaliserte søkeord (spesifikke først) → pent visningsnavn for byen.
// Brukes til å vise ekte bynavn i stedet for RealtyFlows grove soner ("Costa Blanca South - Inland").
const TOWN_DISPLAY: Array<[string, string]> = [
  // Innlandet
  ["banyeres", "Banyeres de Mariola"], ["hondon de las nieves", "Hondón de las Nieves"],
  ["hondon de los frailes", "Hondón de los Frailes"], ["hondon", "Hondón"], ["monforte del cid", "Monforte del Cid"],
  ["monforte", "Monforte del Cid"], ["la romana", "La Romana"], ["el pinos", "Pinoso"], ["pinoso", "Pinoso"],
  ["monovar", "Monóvar"], ["novelda", "Novelda"], ["aspe", "Aspe"], ["villena", "Villena"], ["biar", "Biar"],
  ["castalla", "Castalla"], ["salinas", "Salinas"], ["alguena", "Algueña"], ["petrer", "Petrer"], ["elda", "Elda"],
  ["agost", "Agost"], ["onil", "Onil"], ["tibi", "Tibi"], ["ibi", "Ibi"], ["sax", "Sax"], ["fortuna", "Fortuna"],
  ["abanilla", "Abanilla"], ["crevillent", "Crevillent"], ["crevillente", "Crevillent"],
  // Costa Blanca Nord
  ["alfas del pi", "Alfàs del Pi"], ["alfaz", "Alfàs del Pi"], ["albir", "Albir"], ["altea", "Altea"],
  ["calpe", "Calpe"], ["calp", "Calpe"], ["denia", "Dénia"], ["finestrat", "Finestrat"], ["la nucia", "La Nucía"],
  ["nucia", "La Nucía"], ["moraira", "Moraira"], ["teulada", "Teulada"], ["polop", "Polop"], ["benidorm", "Benidorm"],
  ["campello", "El Campello"], ["sant joan", "Sant Joan d'Alacant"], ["mutxamel", "Mutxamel"], ["muchamiel", "Mutxamel"],
  ["javea", "Jávea"], ["xabia", "Jávea"], ["villajoyosa", "Villajoyosa"], ["vila joiosa", "Villajoyosa"],
  // Costa Blanca Sør
  ["torrevieja", "Torrevieja"], ["orihuela", "Orihuela Costa"], ["guardamar", "Guardamar del Segura"],
  ["santa pola", "Santa Pola"], ["gran alacant", "Gran Alacant"], ["ciudad quesada", "Ciudad Quesada"],
  ["rojales", "Rojales"], ["pilar de la horadada", "Pilar de la Horadada"], ["los montesinos", "Los Montesinos"],
  ["algorfa", "Algorfa"], ["benijofar", "Benijófar"], ["dolores", "Dolores"], ["catral", "Catral"],
  ["daya", "Daya Nueva"], ["bigastro", "Bigastro"], ["jacarilla", "Jacarilla"], ["san miguel", "San Miguel de Salinas"],
  // Costa Cálida / Almería
  ["santiago de la ribera", "Santiago de la Ribera"], ["pulpi", "Pulpí"],
  ["san juan de los terreros", "San Juan de los Terreros"], ["mojacar", "Mojácar"],
  ["garrucha", "Garrucha"], ["cuevas del almanzora", "Cuevas del Almanzora"],
  ["roquetas de mar", "Roquetas de Mar"], ["el ejido", "El Ejido"],
  ["san pedro del pinatar", "San Pedro del Pinatar"], ["san javier", "San Javier"], ["los alcazares", "Los Alcázares"],
  ["torre pacheco", "Torre Pacheco"], ["mazarron", "Mazarrón"], ["aguilas", "Águilas"], ["cartagena", "Cartagena"],
  ["fuente alamo", "Fuente Álamo"], ["alhama", "Alhama de Murcia"], ["banos y mendigo", "Baños y Mendigo"],
  ["avileses", "Avileses"], ["moratalla", "Moratalla"], ["vera", "Vera"], ["almerimar", "Almerimar"],
];

// Nøklene sammenlignes mot normalisert tekst – normaliser dem for å unngå aksent-bommer.
const TOWN_MATCH: Array<[string, string]> = TOWN_DISPLAY.map(([key, display]) => [normalizeSearchText(key), display]);

/**
 * Pent bynavn for en bolig – trekkes ut fra tittel/sted (byen ligger i tittelen,
 * mens RealtyFlows `location` ofte bare er en grov sone). Faller tilbake til
 * delen før komma i location, ellers null.
 */
export function getPropertyTown(property: Property): string | null {
  // Feeds sometimes put the province/region in `town` (e.g. Murcia), while
  // the actual locality is supplied in the title or description.
  const suppliedTown = (property.town || "").trim();
  const isBroadTown = /^(murcia|alicante|almeria|costa\s|costa blanca|costa calida)/i.test(normalizeSearchText(suppliedTown));
  if (suppliedTown && !isBroadTown) return suppliedTown;
  // 1) Tittel + sted er mest pålitelig.
  const hay = normalizeSearchText(
    [property.title, property.title_no, property.title_en, property.title_de, property.location]
      .filter(Boolean)
      .join(" "),
  );
  for (const [key, display] of TOWN_MATCH) {
    if (hay.includes(key)) return display;
  }
  // 2) "Town, Area"-sted (ikke en grov "Costa ..."-sone).
  const loc = (property.location || "").trim();
  if (loc && !/^(costa |murcia$|alicante$|almeria$)/i.test(normalizeSearchText(loc))) {
    const first = loc.split(/[,_]/)[0].trim();
    if (first) return first;
  }
  // 3) Fallback: byen ligger noen ganger bare i beskrivelsesteksten – velg den mest omtalte.
  const desc = normalizeSearchText(
    [
      property.description,
      property.description_no,
      property.description_en,
      property.description_de,
      property.marketing_description,
      property.marketing_description_no,
      property.marketing_description_en,
      property.marketing_description_de,
    ]
      .filter(Boolean)
      .join(" "),
  );
  if (desc) {
    let best: string | null = null;
    let bestCount = 0;
    for (const [key, display] of TOWN_MATCH) {
      const count = desc.split(key).length - 1;
      if (count > bestCount) {
        bestCount = count;
        best = display;
      }
    }
    if (best) return best;
  }
  return suppliedTown || null;
}

/** Broad province is never used as a forced map suffix for a different town. */
export function getPropertyMapQuery(property: Property): string {
  const town = getPropertyTown(property) || property.location || "Spania";
  const normalized = normalizeSearchText(town);
  const province = /\b(pulpi|almerimar|vera|san juan de los terreros|mojacar|garrucha|cuevas del almanzora|roquetas de mar|el ejido|almeria)\b/.test(normalized) ? "Almería"
    : /\b(santiago de la ribera|san javier|san pedro del pinatar|los alcazares|cartagena|murcia|aguilas|mazarron|torre pacheco|alhama de murcia)\b/.test(normalized) ? "Murcia"
    : "";
  return [town, province, "Spain"].filter(Boolean).join(", ");
}

// Boligtype-grupper: en etikett (f.eks. "Leilighet") matcher flere rå typer i dataene
// (blandet norsk/engelsk: "Leilighet", "Ground floor apartment", "Apartment", "studio" …).
const TYPE_BUCKETS: Record<string, string[]> = {
  // Additive groups used by the Norwegian listing and its saved searches.
  hus: ["hus", "house", "villa", "rekkehus", "semidetached", "semi detached", "quad", "townhouse", "bungalow"],
  leiligheter: ["leilighet", "apartment", "studio", "penthouse"],
  villa: ["villa"],
  leilighet: ["leilighet", "apartment", "studio"],
  penthouse: ["penthouse"],
  rekkehus: ["rekkehus", "semidetached", "quad", "townhouse"],
  bungalow: ["bungalow"],
};

/** Matcher en bolig mot en type-etikett via type-gruppene (konsistent på tvers av søkeflater). */
export function propertyMatchesType(property: Property, typeLabel?: string): boolean {
  if (!typeLabel) return true;
  const label = normalizeSearchText(typeLabel);
  const terms = TYPE_BUCKETS[label] || [label];
  const t = normalizeSearchText(String(property.property_type || property.type || ""));
  // The grouped house filter must not match apartment types such as Penthouse.
  if (label === "hus" && TYPE_BUCKETS.leiligheter.some((term) => t.includes(term))) return false;
  return terms.some((term) => t.includes(term));
}

/** Lagret søk / varsel: kjernefiltrene brukt på boligsøket og kartutforskeren. */
export type PropertyFilters = {
  region?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  minSize?: number;
};

/**
 * Matcher en bolig mot et lagret søk. Samme logikk som /eiendommer og kart-utforskeren,
 * slik at varsel-cronen aldri sender treff brukeren ikke ville sett i søket.
 */
export function propertyMatchesFilters(property: Property, f: PropertyFilters): boolean {
  if (f.region && !propertyMatchesRegion(property, f.region)) return false;
  if (f.type && !propertyMatchesType(property, f.type)) return false;
  if (f.minPrice && property.price && property.price < f.minPrice) return false;
  if (f.maxPrice && property.price && property.price > f.maxPrice) return false;
  if (f.minSize) {
    const propArea = getPropertyArea(property) || 0;
    if (propArea !== 0 && propArea < f.minSize) return false;
  }
  return true;
}

export const regions: Array<{ key: RegionKey; label: string; description: string; aliases: string[]; locations: string[] }> = [
  {
    key: "costa-blanca-nord",
    label: "Costa Blanca Nord",
    description: "Altea, Albir, Calpe, Finestrat, Polop, La Nucia, Denia, Javea og Moraira.",
    aliases: ["costa blanca north", "costa blanca north inland", "costa blanca nord", "costa blanca norte"],
    locations: ["alicante", "altea", "albir", "calpe", "benidorm", "denia", "javea", "jávea", "polop", "la nucia", "finestrat", "villajoyosa", "moraira", "alfaz", "alfas"],
  },
  {
    key: "costa-blanca-sor",
    label: "Costa Blanca Sør",
    description: "Torrevieja, Orihuela Costa, Ciudad Quesada, Guardamar, Alicante og Santa Pola.",
    aliases: ["costa blanca south", "costa blanca south inland", "costa blanca sør", "costa blanca sor", "costa blanca sur"],
    locations: [
      "torrevieja",
      "orihuela",
      "ciudad quesada",
      "ciudad quesasa",
      "villamartin",
      "guardamar",
      "alicante",
      "santa pola",
      "rojales",
      "san miguel",
      "campoamor",
      "gran alacant",
      "la mata",
      "la zenia",
      "san fulgencio",
    ],
  },
  {
    key: "costa-calida",
    label: "Costa Calida",
    description: "San Pedro del Pinatar, Los Alcazares, La Manga, Cartagena, Murcia og nærliggende områder.",
    aliases: ["costa calida", "costa cálida", "costa calida inland", "costa cálida inland"],
    locations: [
      "calida",
      "cálida",
      "murcia",
      "la manga",
      "san pedro",
      "san pienetar",
      "pilar de la horadada",
      "los alcazares",
      "los alcázares",
      "torre pacheco",
      "cartagena",
      "altaona",
      "calasparra",
      "playa honda",
      "roda",
      "san javier",
      "santiago de la ribera",
      "santiage de la ribera",
      "yecla",
    ],
  },
  {
    key: "costa-de-almeria",
    label: "Costa de Almería",
    description: "Pulpí, San Juan de los Terreros, Vera, Mojácar, Almerimar og øvrige Almería-provinsen.",
    aliases: ["costa de almeria", "costa almeria", "almeria province", "provincia de almeria"],
    locations: ["pulpi", "san juan de los terreros", "vera", "mojacar", "garrucha", "cuevas del almanzora", "almerimar", "el ejido", "roquetas de mar", "almeria"],
  },
  {
    key: "innlandet",
    label: "Innlandet",
    description: "Biar, Villena, Sax, Castalla, Banyeres, Pinoso, Monóvar, Salinas, La Romana og Hondón-dalene.",
    aliases: [
      "innlandet",
      "inland",
      "costa blanca inland",
      "costa blanca innland",
      "alicante inland",
      "vinalopo",
      "vinalopó",
    ],
    locations: [
      "alicante",
      "biar",
      "villena",
      "sax",
      "castalla",
      "onil",
      "ibi",
      "tibi",
      "agost",
      "banyeres",
      "bañeres",
      "beneixama",
      "camp de mirra",
      "canada",
      "cañada",
      "pinoso",
      "el pinos",
      "el pinós",
      "monovar",
      "monóvar",
      "salinas",
      "la romana",
      "alguena",
      "algueña",
      "hondon",
      "hondón",
      "aspe",
      "novelda",
      "monforte del cid",
      "petrer",
      "elda",
    ],
  },
];

/**
 * Stabilt SEO-minimum for områdehierarkiet.
 * RealtyFlow-profiler kan berike/overstyre disse, men de viktigste URL-ene
 * skal ikke forsvinne dersom area-profile API-et er tomt eller midlertidig utilgjengelig.
 */
const STATIC_AREA_PROFILES: AreaProfile[] = [
  { name: "Polop", slug: "polop", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Polop på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Polop før du velger bolig.", is_public: true, published: true },
  { name: "Altea", slug: "altea", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Altea på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Altea før du velger bolig.", is_public: true, published: true },
  { name: "Albir", slug: "albir", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Albir på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Albir før du velger bolig.", is_public: true, published: true },
  { name: "Calpe", slug: "calpe", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Calpe på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Calpe før du velger bolig.", is_public: true, published: true },
  { name: "Finestrat", slug: "finestrat", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Finestrat på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Finestrat før du velger bolig.", is_public: true, published: true },
  { name: "Benidorm", slug: "benidorm", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Benidorm på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Benidorm før du velger bolig.", is_public: true, published: true },
  { name: "Villajoyosa", slug: "villajoyosa", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Villajoyosa på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Villajoyosa før du velger bolig.", is_public: true, published: true },
  { name: "Dénia", slug: "denia", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Dénia på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Dénia før du velger bolig.", is_public: true, published: true },
  { name: "Moraira", slug: "moraira", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Moraira på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Moraira før du velger bolig.", is_public: true, published: true },
  { name: "Jávea", slug: "javea", region: "Costa Blanca Nord", hero_blurb: "Områdeguide og boliger i Jávea på Costa Blanca Nord.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Jávea før du velger bolig.", is_public: true, published: true },
  { name: "Torrevieja", slug: "torrevieja", region: "Costa Blanca Sør", hero_blurb: "Områdeguide og boliger i Torrevieja på Costa Blanca Sør.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Torrevieja før du velger bolig.", is_public: true, published: true },
  { name: "Guardamar del Segura", slug: "guardamar", region: "Costa Blanca Sør", hero_blurb: "Områdeguide og boliger i Guardamar på Costa Blanca Sør.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Guardamar før du velger bolig.", is_public: true, published: true },
  { name: "Ciudad Quesada", slug: "ciudad-quesada", region: "Costa Blanca Sør", hero_blurb: "Områdeguide og boliger i Ciudad Quesada på Costa Blanca Sør.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Ciudad Quesada før du velger bolig.", is_public: true, published: true },
  { name: "Orihuela Costa", slug: "orihuela-costa", region: "Costa Blanca Sør", hero_blurb: "Områdeguide og boliger i Orihuela Costa på Costa Blanca Sør.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Orihuela Costa før du velger bolig.", is_public: true, published: true },
  { name: "Santa Pola", slug: "santa-pola", region: "Costa Blanca Sør", hero_blurb: "Områdeguide og boliger i Santa Pola på Costa Blanca Sør.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Santa Pola før du velger bolig.", is_public: true, published: true },
  { name: "San Pedro del Pinatar", slug: "san-pedro-del-pinatar", region: "Costa Cálida", hero_blurb: "Områdeguide og boliger i San Pedro del Pinatar på Costa Cálida.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i San Pedro del Pinatar før du velger bolig.", is_public: true, published: true },
  { name: "San Javier", slug: "san-javier", region: "Costa Cálida", hero_blurb: "Områdeguide og boliger i San Javier på Costa Cálida.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i San Javier før du velger bolig.", is_public: true, published: true },
  { name: "Los Alcázares", slug: "los-alcazares", region: "Costa Cálida", hero_blurb: "Områdeguide og boliger i Los Alcázares på Costa Cálida.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i Los Alcázares før du velger bolig.", is_public: true, published: true },
  { name: "La Manga", slug: "la-manga", region: "Costa Cálida", hero_blurb: "Områdeguide og boliger i La Manga på Costa Cálida.", description: "Sammenlign boligtyper, beliggenhet og hverdagsliv i La Manga før du velger bolig.", is_public: true, published: true },
];


const defaultTitle: Record<PropertyLocale, string> = {
  no: "Nybygg i Spania",
  de: "Neubau in Spanien",
  en: "New build in Spain",
};

const fallbackLocaleOrder: Record<PropertyLocale, PropertyLocale[]> = {
  no: ["no", "en", "de"],
  de: ["de", "en", "no"],
  en: ["en", "de", "no"],
};

const commonTypeTranslations: Record<PropertyLocale, Record<string, string>> = {
  no: {
    apartment: "Leilighet",
    apartments: "Leilighet",
    wohnung: "Leilighet",
    townhouse: "Rekkehus",
    townhouses: "Rekkehus",
    reihenhaus: "Rekkehus",
    plot: "Tomt",
    plots: "Tomt",
    grundstuck: "Tomt",
    grundstueck: "Tomt",
    "new build": "Nybygg",
    neubau: "Nybygg",
  },
  de: {
    leilighet: "Wohnung",
    apartment: "Wohnung",
    apartments: "Wohnung",
    rekkehus: "Reihenhaus",
    townhouse: "Reihenhaus",
    townhouses: "Reihenhaus",
    tomannsbolig: "Doppelhaushälfte",
    "semi detached": "Doppelhaushälfte",
    nybygg: "Neubau",
    "new build": "Neubau",
    "new builds": "Neubau",
    tomt: "Grundstück",
    plot: "Grundstück",
    plots: "Grundstücke",
    villa: "Villa",
    penthouse: "Penthouse",
    bungalow: "Bungalow",
    duplex: "Duplex",
    finca: "Finca",
  },
  en: {
    leilighet: "Apartment",
    wohnung: "Apartment",
    rekkehus: "Townhouse",
    reihenhaus: "Townhouse",
    tomannsbolig: "Semi-detached",
    doppelhaushalfte: "Semi-detached",
    doppelhaushaelfte: "Semi-detached",
    nybygg: "New build",
    neubau: "New build",
    tomt: "Plot",
    grundstuck: "Plot",
    grundstueck: "Plot",
    villa: "Villa",
    penthouse: "Penthouse",
    bungalow: "Bungalow",
    duplex: "Duplex",
    finca: "Finca",
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanStringValue(value: unknown) {
  if (typeof value === "string") return cleanPropertyText(value);
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return "";
}

function readField(property: Property, key: string) {
  return cleanStringValue((property as Record<string, unknown>)[key]);
}

function readTranslationObject(value: unknown, field: string, locale: PropertyLocale): string {
  if (!isRecord(value)) return "";

  const directLocale = value[locale];
  if (isRecord(directLocale)) {
    const translated =
      directLocale[field] ||
      directLocale[`${field}_${locale}`] ||
      (field === "title" ? directLocale.name || directLocale.heading : undefined);
    const translatedText = cleanStringValue(translated);
    if (translatedText) return translatedText;
  }

  const directField = value[field];
  if (isRecord(directField)) {
    const translated = cleanStringValue(directField[locale]);
    if (translated) return translated;
  }

  const localeField = cleanStringValue(value[`${field}_${locale}`]);
  if (localeField) return localeField;

  return "";
}

function readTranslationArray(value: unknown, field: string, locale: PropertyLocale): string {
  if (!Array.isArray(value)) return "";
  const match = value.find((item) => {
    if (!isRecord(item)) return false;
    const lang = cleanStringValue(item.locale || item.language || item.lang).toLowerCase();
    return lang === locale || lang.startsWith(`${locale}-`) || (locale === "no" && lang === "nb");
  });
  return isRecord(match)
    ? cleanStringValue(match[field] || match[`${field}_${locale}`] || (field === "title" ? match.name : undefined))
    : "";
}

function readTranslatedField(property: Property, field: string, locale: PropertyLocale) {
  const fromObject = readTranslationObject(property.translations, field, locale);
  if (fromObject) return fromObject;
  return readTranslationArray(property.translations, field, locale);
}

function pickLongest(candidates: string[]) {
  return candidates.filter(Boolean).sort((a, b) => b.length - a.length)[0] || "";
}

function localizedFieldCandidates(field: string, locale: PropertyLocale) {
  const suffixes =
    locale === "no"
      ? ["no", "nb", "nb_no", "nb-NO"]
      : locale === "de"
        ? ["de", "de_de", "de-DE"]
        : ["en", "en_gb", "en-GB", "en_us", "en-US"];
  return suffixes.map((suffix) => `${field}_${suffix}`);
}

/** Property title is a heading, never a source description or a slogan.
 * Factual details in the heading help distinguish individual units without inventing USPs.
 */
export function getLocalizedPropertyTitle(property: Property, locale: PropertyLocale = "no") {
  const localized = [
    ...localizedFieldCandidates("title", locale).map((field) => readField(property, field)),
    readTranslatedField(property, "title", locale),
  ].find(Boolean);
  const candidate = String(localized || "").replace(/\s+/g, " ").trim();
  const generic = /\b(drømmebolig|drømmehus|fantastisk|luksus|eksklusiv|spectacular|amazing|dream home|luxury|stunning|lujoso|espectacular|fantástico|traumhaus)\b/i;
  // A long feed title may contain a complete sales description. Never put it in H1 or breadcrumbs.
  if (candidate && candidate.length <= 110 && !generic.test(candidate)) return candidate;
  const type = getLocalizedPropertyType(property, locale);
  const town = getPropertyTown(property) || readField(property, "location");
  const beds = Number(property.bedrooms) > 0 ? Number(property.bedrooms) : null;
  const area = getPropertyArea(property);
    const bedroomLabel = locale === "en" ? "bedrooms" : locale === "de" ? "Schlafzimmer" : "soverom";
  const where = locale === "en" ? "in" : locale === "de" ? "in" : "i";
  const details = [beds ? `${beds} ${bedroomLabel}` : "", area > 0 ? `${area} m²` : ""].filter(Boolean).join(" · ");
  const factual = [type || (locale === "no" ? "Bolig" : "Property"), details, town ? `${where} ${town}` : ""].filter(Boolean).join(" – ");
  return factual || candidate.slice(0, 110) || defaultTitle[locale];
}

/** Conservative protection against Norwegian copy accidentally stored in localized feed fields. */
function looksNorwegianDescription(text: string): boolean {
  return /\b(?:boligen|soverom|bad(?:et)?|beliggende|felles|svømmebasseng(?:er)?|innendørs|utendørs|parkeringsplass|leiligheten|topp(?:leilighet)|oppvarmet|forhåndsinstallasjon|nær|tomten|kjøkken|terrasse(?:n)?|nybygg(?:et)?|flott|utsikt(?:en)?)\b/i.test(text);
}

/** Honest, language-specific facts when RealtyFlow has no usable translation. */
function buildLocalizedPropertySummary(property: Property, locale: Exclude<PropertyLocale, "no">): string {
  const type = getLocalizedPropertyType(property, locale);
  const place = getPropertyTown(property) || readField(property, "location");
  const bedrooms = Number(property.bedrooms) || 0;
  const bathrooms = Number(property.bathrooms) || 0;
  const builtArea = getPropertyArea(property);
  const plot = Number(property.plot_size) || 0;
  if (locale === "de") {
    const intro = [type || "Immobilie", place ? `in ${place}` : "in Spanien"].join(" ");
    const facts = [bedrooms ? `${bedrooms} Schlafzimmer` : "", bathrooms ? `${bathrooms} Badezimmer` : "", builtArea ? `${builtArea} m² Wohnfläche` : "", plot ? `${plot} m² Grundstück` : "", property.pool ? "Swimmingpool" : ""].filter(Boolean);
    return `${intro}. ${facts.length ? `Ausstattung laut Exposé: ${facts.join(", ")}. ` : ""}Fordern Sie die aktuelle Objektbeschreibung, Grundrisse und Verfügbarkeit bei Zen Eco Homes an.`;
  }
  const intro = [type || "Property", place ? `in ${place}` : "in Spain"].join(" ");
  const facts = [bedrooms ? `${bedrooms} bedrooms` : "", bathrooms ? `${bathrooms} bathrooms` : "", builtArea ? `${builtArea} m² built area` : "", plot ? `${plot} m² plot` : "", property.pool ? "swimming pool" : ""].filter(Boolean);
  return `${intro}. ${facts.length ? `Property details: ${facts.join(", ")}. ` : ""}Request the latest brochure, floor plans and availability from Zen Eco Homes.`;
}

export function getLocalizedPropertyDescription(property: Property, locale: PropertyLocale = "no") {
  // Norsk: bruk RealtyFlows redaksjonelle, faktabaserte tekst (editorial_no) når den
  // finnes. Rå feed-beskrivelse (source_description/description) er fallback. Ingen
  // AI-kall her – teksten er ferdig generert i RealtyFlow.
  if (locale === "no" && property.editorial_no_approved === true) {
    // Vis kun uttrykkelig godkjent redaksjonell tekst; forslag må ikke publiseres automatisk.
    const editorial = buildEditorialDescription(property.editorial_no);
    if (editorial) return editorial;
  }

  // RealtyFlow writes AI drafts into description_no even before review.
  // If an editorial object exists but was not approved, do not expose the
  // generated Norwegian description as the public fallback.
  const unapprovedNorwegianEditorial = locale === "no" && Boolean(property.editorial_no) && property.editorial_no_approved !== true;
  const localized = pickLongest([
    ...localizedFieldCandidates("marketing_description", locale).map((field) => readField(property, field)),
    ...localizedFieldCandidates("description", locale)
      .filter((field) => !unapprovedNorwegianEditorial || !/^description_(?:no|nb|nb_no|nb-NO)$/.test(field))
      .map((field) => readField(property, field)),
    readTranslatedField(property, "marketing_description", locale),
    ...(unapprovedNorwegianEditorial ? [] : [readTranslatedField(property, "description", locale)]),
  ]);
  if (localized && (locale === "no" || !looksNorwegianDescription(localized))) return localized;

  // Never display a Norwegian/other-locale description on an international listing.
  // RealtyFlow may not have a reviewed translation for every incoming feed record.
  if (locale !== "no") return buildLocalizedPropertySummary(property, locale);

  for (const fallbackLocale of fallbackLocaleOrder[locale]) {
    const fallback = pickLongest([
      ...localizedFieldCandidates("marketing_description", fallbackLocale).map((field) => readField(property, field)),
      ...localizedFieldCandidates("description", fallbackLocale).map((field) => readField(property, field)),
      readTranslatedField(property, "marketing_description", fallbackLocale),
      readTranslatedField(property, "description", fallbackLocale),
    ]);
    if (fallback) return fallback;
  }

  return pickLongest([readField(property, "marketing_description"), readField(property, "description"), locale === "no" ? readField(property, "source_description") : ""]);
}

/**
 * Substring-basert normalisering av engelske/blandede feed-boligtyper til rene
 * norske etiketter ("Ground Floor Bungalow" → "Bungalow", "Semidetached" →
 * "Tomannsbolig", "Quad" → "Rekkehus"). Rekkefølgen er prioritert.
 */
function norwegianTypeFromRaw(raw: string): string {
  const t = raw.toLowerCase();
  const has = (...terms: string[]) => terms.some((term) => t.includes(term));
  if (has("penthouse")) return "Toppleilighet";
  if (has("studio")) return "Studioleilighet";
  if (has("duplex")) return "Toplansleilighet";
  if (has("bungalow")) return "Bungalow";
  if (has("semi detached", "semi-detached", "semidetached", "tomannsbolig")) return "Tomannsbolig";
  if (has("quad")) return "Rekkehus";
  if (has("town", "terraced", "rekkehus", "reihenhaus")) return "Rekkehus";
  if (has("apartment", "apartments", "flat", "wohnung", "leilighet", "ground floor", "top floor", "middle floor"))
    return "Leilighet";
  if (has("finca", "country house", "cortijo", "rural")) return "Finca";
  if (has("villa", "detached", "chalet")) return "Villa";
  if (has("plot", "land", "grundst")) return "Tomt";
  if (has("commercial", "business", "local")) return "Næringslokale";
  if (has("new build", "neubau", "nybygg", "obra nueva")) return "Nybygg";
  // Ellers: gjør om ROPENDE/rå tekst til pen setningsform.
  return raw
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getLocalizedPropertyType(property: Property, locale: PropertyLocale = "no") {
  const localized = [
    ...localizedFieldCandidates("property_type", locale).map((field) => readField(property, field)),
    ...localizedFieldCandidates("type", locale).map((field) => readField(property, field)),
    readTranslatedField(property, "property_type", locale),
    readTranslatedField(property, "type", locale),
  ].find(Boolean);
  if (localized) return localized;

  const raw = readField(property, "property_type") || readField(property, "type") || "Nybygg";
  const key = normalizeSearchText(raw);
  const dict = commonTypeTranslations[locale][key];
  if (dict) return dict;
  // Norsk er primærmarkedet: normaliser engelske/blandede feed-typer til rene etiketter.
  if (locale === "no") return norwegianTypeFromRaw(raw);
  return raw;
}

export function getPropertyTitle(property: Property) {
  return getLocalizedPropertyTitle(property, "no");
}

export function getPropertyDescription(property: Property) {
  return getLocalizedPropertyDescription(property, "no");
}

export function cleanPropertyText(value: string) {
  return value
    .replace(/&#13;|&#x0d;|&#xD;/gi, "\n")
    .replace(/&#10;|&#x0a;|&#xA;/gi, "\n")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/\r/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getPropertyRef(property: Property) {
  return property.ref || property.external_id || property.id || "";
}

export function getPropertyType(property: Property) {
  return getLocalizedPropertyType(property, "no");
}

export function getPropertyArea(property: Property) {
  return property.built_area || property.area || 0;
}

export function getPropertyImages(property: Property) {
  const images = new Set<string>();
  if (property.primary_image) images.add(property.primary_image);
  if (property.image_path) images.add(property.image_path);

  if (Array.isArray(property.gallery)) {
    property.gallery.filter(Boolean).forEach((image) => images.add(image));
  }

  if (Array.isArray(property.images_json)) {
    property.images_json.filter(Boolean).forEach((image) => images.add(image));
  }

  if (typeof property.images_json === "string") {
    try {
      const parsed = JSON.parse(property.images_json);
      if (Array.isArray(parsed)) parsed.filter(Boolean).forEach((image) => images.add(String(image)));
    } catch {
      if (property.images_json.startsWith("http")) images.add(property.images_json);
    }
  }

  return Array.from(images);
}

export function getPrimaryImage(property: Property, fallback = fallbackImages[0]) {
  return getPropertyImages(property)[0] || fallback;
}

export function formatPriceForLocale(price?: number, locale: PropertyLocale = "no") {
  if (!price) {
    if (locale === "de") return "Preis auf Anfrage";
    if (locale === "en") return "Price on request";
    return "Pris på forespørsel";
  }
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : locale === "en" ? "en-GB" : "nb-NO", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatPrice(price?: number) {
  return formatPriceForLocale(price, "no");
}

export function getRegionLabel(region?: string) {
  return regions.find((item) => item.key === region)?.label || "";
}

export function getPropertySearchText(property: Property) {
  return normalizeSearchText(
    [
      property.region,
      property.location,
      property.town,
      property.title,
      property.title_no,
      property.title_en,
      property.title_de,
      property.title_es,
      property.title_fr,
      property.title_ru,
      property.description,
      property.description_no,
      property.description_en,
      property.description_de,
      property.description_es,
      property.description_fr,
      property.description_ru,
      property.ref,
      property.external_id,
      property.property_type,
      property.property_type_no,
      property.property_type_en,
      property.property_type_de,
      property.type,
      property.type_no,
      property.type_en,
      property.type_de,
      JSON.stringify(property.translations || ""),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

export function propertyMatchesRegion(property: Property, region?: string) {
  if (!region) return true;
  const selected = regions.find((item) => item.key === region);
  if (!selected) return true;
  // Province/locality takes precedence over a conflicting broad feed label
  // (e.g. "Pulpí - Murcia"). Never place an Almería listing in Costa Cálida.
  const locality = normalizeSearchText([getPropertyTown(property), property.location, property.region].filter(Boolean).join(" "));
  const almeriaLocality = /\b(pulpi|san juan de los terreros|mojacar|garrucha|cuevas del almanzora|almerimar|el ejido|roquetas de mar|almeria)\b/.test(locality)
    || /\bvera\b/.test(normalizeSearchText(getPropertyTown(property) || ""));
  if (almeriaLocality) return selected.key === "costa-de-almeria";
  const verifiedTown = normalizeSearchText(getPropertyTown(property) || "");
  if (/\b(santiago de la ribera|san pedro del pinatar|san javier|los alcazares|torre pacheco|cartagena|aguilas|mazarron)\b/.test(verifiedTown)) {
    return selected.key === "costa-calida";
  }
  const explicitRegionText = normalizeSearchText([property.region, property.location].filter(Boolean).join(" "));
  if (explicitRegionText) {
    // RealtyFlow merker innlandssonene på Costa Blanca som "Costa Blanca South/North - Inland".
    // Disse hører til innlandet (Aspe, Pinoso, Hondón, Monóvar m.fl.), selv om teksten også
    // inneholder kyst-aliaset "costa blanca south/north". La innland-signalet vinne her.
    // Costa Calida - Inland / Costa de Almeria - Inland berøres ikke (utenfor Costa Blanca-innlandet).
    if (/costa blanca[^]*\b(inland|innland)/.test(explicitRegionText)) {
      return selected.key === "innlandet";
    }
    const regionAliases = regions.flatMap((item) =>
      item.aliases.map((alias) => ({ region: item.key, alias: normalizeSearchText(alias) })),
    );
    const explicitMatch = regionAliases.find(({ alias }) => explicitRegionText.includes(alias));
    if (explicitMatch) return explicitMatch.region === selected.key;
  }
  const normalizedHaystack = getPropertySearchText(property);
  const regionTerms = [...selected.aliases, ...selected.locations];
  return regionTerms.some((term) => normalizedHaystack.includes(normalizeSearchText(term)));
}

export function propertyMatchesArea(property: Property, area?: string) {
  if (!area) return true;
  const areaTerm = normalizeSearchText(area);
  const normalizedHaystack = getPropertySearchText(property);
  return normalizedHaystack.includes(areaTerm);
}

export function propertyMatchesLifestyle(property: Property, lifestyle?: string) {
  if (!lifestyle) return true;
  const haystack = getPropertySearchText(property);
  const terms: Record<string, string[]> = {
    pool: ["pool", "basseng", "private pool", "privat basseng"],
    sea: ["sea", "sjo", "sjø", "beach", "strand", "hav", "seafront", "sea view", "havutsikt"],
    golf: ["golf", "golf resort", "golfbane", "la marquesa", "altaona", "roda"],
  };

  if (lifestyle === "pool" && property.pool) return true;
  return (terms[lifestyle] || []).some((term) => haystack.includes(normalizeSearchText(term)));
}

export function areaMatchesRegion(profile: AreaProfile, region?: string) {
  if (!region) return true;
  const selected = regions.find((item) => item.key === region);
  if (!selected) return true;
  const haystack = [profile.region, profile.name, profile.slug]
    .filter(Boolean)
    .join(" ")
    .toString();
  const normalizedHaystack = normalizeSearchText(haystack);

  if (region === "costa-blanca-sor" && /(sor|south|sur)/.test(normalizedHaystack)) return true;
  if (region === "costa-calida" && /(calida|murcia)/.test(normalizedHaystack)) return true;
  if (region === "costa-blanca-nord" && /(nord|north|norte)/.test(normalizedHaystack)) return true;

  return [...selected.aliases, ...selected.locations].some((location) =>
    normalizedHaystack.includes(normalizeSearchText(location)),
  );
}

export async function getProperties(limit?: number, brandId?: string): Promise<Property[]> {
  try {
    const propertyUrl = new URL("/api/properties", REALTYFLOW_BASE);
    if (brandId) propertyUrl.searchParams.set("brandId", brandId);
    propertyUrl.searchParams.set("view", "summary");
    if (limit && limit > 0) propertyUrl.searchParams.set("limit", String(limit));
    const res = await fetch(propertyUrl.toString(), {
      next: { revalidate: PROPERTY_CACHE_SECONDS },
      signal: AbortSignal.timeout(PROPERTY_FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallbackProperties.slice(0, limit);
    const data = await res.json();
    const items = (Array.isArray(data) ? data : []).filter(isPubliclyAvailableProperty);
    return (limit ? items.slice(0, limit) : items) as Property[];
  } catch {
    return fallbackProperties.slice(0, limit);
  }
}

export async function getAreaProfiles(): Promise<AreaProfile[]> {
  const mergeWithStatic = (profiles: AreaProfile[], hidden: AreaProfile[]) => {
    const merged = new Map<string, AreaProfile>();
    for (const profile of STATIC_AREA_PROFILES) {
      merged.set(areaProfileSlug(profile), profile);
    }
    for (const profile of profiles) {
      const key = areaProfileSlug(profile);
      if (!key) continue;
      merged.set(key, { ...merged.get(key), ...profile });
    }
    for (const profile of hidden) merged.delete(areaProfileSlug(profile));
    return [...merged.values()];
  };

  try {
    const res = await fetch(`${REALTYFLOW_BASE}/api/area-profiles?brandId=zeneco&public=1`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(PROPERTY_FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return STATIC_AREA_PROFILES;
    const data = await res.json();
    const profiles = Array.isArray(data.profiles) ? (data.profiles as AreaProfile[]) : [];
    const visible = profiles.filter((profile) => {
      const visibilityFields = [
        profile.show_on_website,
        profile.website_visible,
        profile.is_public,
        profile.published,
      ].filter((value) => typeof value === "boolean");
      return visibilityFields.length ? visibilityFields.some(Boolean) : true;
    });
    return mergeWithStatic(visible, profiles.filter(profile => !visible.includes(profile)));
  } catch {
    return STATIC_AREA_PROFILES;
  }
}

export async function getLandPlots(): Promise<LandPlot[]> {
  try {
    const res = await fetch(`${REALTYFLOW_BASE}/api/plots`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.plots) ? (data.plots as LandPlot[]) : [];
  } catch {
    return [];
  }
}

export async function getProperty(id: string, brandId = "zeneco"): Promise<Property | null> {
  const normalizedId = String(id || "").trim();
  if (!normalizedId || ["null", "undefined"].includes(normalizedId.toLowerCase())) return null;

  // Property cards and saved-search emails link by ref (or external_id/id).
  // RealtyFlow versions differ in whether the single-property API accepts
  // ref= or id=. Check identity before accepting an API response: older
  // versions can return the full catalogue for an unknown query parameter.
  const matchesRequestedProperty = (property: Property): boolean =>
    [property.ref, property.external_id, property.id].some(
      (value) => typeof value === "string" && value.trim() === normalizedId,
    );

  const read = async (lookup: "ref" | "id"): Promise<Property | null> => {
    const propertyUrl = new URL("/api/properties", REALTYFLOW_BASE);
    propertyUrl.searchParams.set(lookup, normalizedId);
    if (brandId) propertyUrl.searchParams.set("brandId", brandId);
    const res = await fetch(propertyUrl.toString(), {
      next: { revalidate: PROPERTY_CACHE_SECONDS },
      signal: AbortSignal.timeout(PROPERTY_FETCH_TIMEOUT_MS),
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const data: unknown = await res.json();

    if (Array.isArray(data)) {
      return (data as Property[]).find((property) => matchesRequestedProperty(property) && isPubliclyAvailableProperty(property)) || null;
    }
    if (!data || typeof data !== "object") return null;
    const response = data as Record<string, unknown>;
    const candidate = (response.property && typeof response.property === "object"
      ? response.property
      : response) as Property;
    return matchesRequestedProperty(candidate) && isPubliclyAvailableProperty(candidate) ? candidate : null;
  };

  const looksLikeUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalizedId);
  const firstLookup = looksLikeUuid ? "id" : "ref";
  try {
    const first = await read(firstLookup);
    if (first) return first;
  } catch {
    // Retry through the alternate lookup and finally the public catalogue.
  }

  try {
    const second = await read(firstLookup === "ref" ? "id" : "ref");
    if (second) return second;
  } catch {
    // A transient single-property API failure must not break a live card link.
  }

  // The catalogue is the source of URLs shown on the website. If the detail
  // endpoint fails to resolve a visible ref, recover from that same feed.
  // Next.js caches this feed according to PROPERTY_CACHE_SECONDS.
  const catalogue = await getProperties(0, brandId);
  return catalogue.find(matchesRequestedProperty) || null;
}

export function parseLeadBudgetEstimate(value?: string) {
  const raw = String(value || "").trim();
  if (!raw) return 0;
  const matches = raw.replace(/\u00a0/g, " ").match(/\d[\d\s.,]*/g) || [];
  const values = matches
    .map((chunk) => Number(chunk.replace(/[\s.]/g, "").replace(",", ".")))
    .filter((number) => Number.isFinite(number) && number > 0);
  if (!values.length) return 0;
  if (values.length === 1) return Math.round(values[0]);
  return Math.round((Math.min(...values) + Math.max(...values)) / 2);
}

export async function sendLead(payload: LeadPayload) {
  const pipelineValue = parseLeadBudgetEstimate(payload.budget);
  const propertyInterest = [payload.property_ref, payload.property_title].filter(Boolean).join(" - ");
  const notes = [
    payload.request_type ? `Forespørsel: ${payload.request_type}` : "",
    payload.property_ref ? `Boligref: ${payload.property_ref}` : "",
    payload.property_title ? `Bolig: ${payload.property_title}` : "",
    payload.message,
    payload.preferred_area ? `Område: ${payload.preferred_area}` : "",
    payload.budget ? `Budsjett: ${payload.budget}` : "",
    payload.property_type ? `Boligtype: ${payload.property_type}` : "",
    payload.bedrooms ? `Soverom: ${payload.bedrooms}` : "",
    payload.timeline ? `Tidslinje: ${payload.timeline}` : "",
    payload.purchase_goal ? `Bruk/mål: ${payload.purchase_goal}` : "",
    payload.financing_status ? `Finansiering: ${payload.financing_status}` : "",
    payload.spain_experience ? `Spania-erfaring: ${payload.spain_experience}` : "",
    payload.next_step ? `Ønsket neste steg: ${payload.next_step}` : "",
    payload.partner_type ? `Partnertype: ${payload.partner_type}` : "",
    payload.partnership_interest ? `Partnersamarbeid: ${payload.partnership_interest}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.ZENECO_API_KEY) {
    headers["x-realtyflow-source-key"] = process.env.ZENECO_API_KEY;
  }

  const res = await fetch(`${REALTYFLOW_BASE}/api/public/leads`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      name: payload.name,
      email: payload.email,
      phone: payload.phone || null,
      page_url: payload.page_url || null,
      preferred_area: payload.preferred_area || null,
      budget: payload.budget || null,
      timeline: payload.timeline || null,
      property_type: payload.property_type || null,
      bedrooms: payload.bedrooms || null,
      property_ref: payload.property_ref || null,
      property_title: payload.property_title || null,
      request_type: payload.request_type || null,
      organization_name: payload.organization_name || null,
      organization_type: payload.organization_type || null,
      contact_role: payload.contact_role || null,
      user_count: payload.user_count || null,
      corporate_model: payload.corporate_model || null,
      corporate_needs: payload.corporate_needs || null,
      calculator_context: payload.calculator_context || null,
      submission_id: payload.submission_id || null,
      partner_type: payload.partner_type || null,
      partnership_interest: payload.partnership_interest || null,
      referral_partner_id: payload.referral_partner_id || null,
      source: payload.source || "zenecohomes-next",
      utm_source: payload.utm_source || null,
      utm_medium: payload.utm_medium || null,
      utm_campaign: payload.utm_campaign || null,
      utm_content: payload.utm_content || null,
      notes,
      pipeline_status: "NEW",
      pipeline_value: pipelineValue,
      property_interest: propertyInterest || payload.preferred_area || "",
      brand: "zeneco",
      brand_id: "zeneco",
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    throw new Error("Kunne ikke sende lead til RealtyFlow");
  }

  return res.json();
}

export const fallbackImages = [
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1400&q=82",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1400&q=82",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1400&q=82",
];

export const fallbackProperties: Property[] = [
  {
    id: "fallback-finestrat",
    ref: "ZEH-FIN-001",
    title_no: "Moderne villa med basseng",
    title_de: "Moderne Villa mit Pool",
    title_en: "Modern villa with pool",
    location: "Finestrat",
    price: 545000,
    bedrooms: 3,
    bathrooms: 3,
    built_area: 156,
    property_type: "Villa",
    primary_image: fallbackImages[0],
    description_no:
      "Et stilrent nybygg med privat uteområde, moderne planløsning og kort vei til strand, golf og servicetilbud.",
    description_de:
      "Ein stilvoller Neubau mit privatem Außenbereich, moderner Raumaufteilung und kurzer Entfernung zu Strand, Golf und Dienstleistungen.",
    description_en:
      "A stylish new build with private outdoor space, a modern layout and easy access to beach, golf and everyday services.",
  },
  {
    id: "fallback-altea",
    ref: "ZEH-ALT-002",
    title_no: "Ny leilighet nær strand og sentrum",
    title_de: "Neue Wohnung nahe Strand und Zentrum",
    title_en: "New apartment near the beach and town centre",
    location: "Altea",
    price: 349000,
    bedrooms: 2,
    bathrooms: 2,
    built_area: 98,
    property_type: "Leilighet",
    primary_image: fallbackImages[1],
    description_no:
      "Lys og moderne leilighet i et nyere prosjekt med gode fellesområder og praktisk beliggenhet.",
    description_de:
      "Helle, moderne Wohnung in einem neueren Projekt mit guten Gemeinschaftsbereichen und praktischer Lage.",
    description_en:
      "A bright modern apartment in a newer development with good communal areas and a practical location.",
  },
  {
    id: "fallback-polop",
    ref: "ZEH-POL-003",
    title_no: "Energieffektivt rekkehus med takterrasse",
    title_de: "Energieeffizientes Reihenhaus mit Dachterrasse",
    title_en: "Energy-efficient townhouse with roof terrace",
    location: "Polop",
    price: 289000,
    bedrooms: 3,
    bathrooms: 2,
    built_area: 112,
    property_type: "Rekkehus",
    primary_image: fallbackImages[2],
    description_no:
      "Et innbydende nybygg for deg som vil ha roligere omgivelser, fjellutsikt og kort vei til kysten.",
    description_de:
      "Ein einladender Neubau für Käufer, die ruhigere Umgebung, Bergblick und kurze Wege zur Küste wünschen.",
    description_en:
      "An inviting new build for buyers who want quieter surroundings, mountain views and quick access to the coast.",
  },
];
