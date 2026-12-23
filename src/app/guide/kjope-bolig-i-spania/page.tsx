import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PurchaseBudgetCalculator } from "@/components/PurchaseBudgetCalculator";
import { ANDREA_PORTRAIT_DATA_URI } from "@/lib/andreaPortrait";
import { Footer } from "@/components/Footer";

import { PropertyCard } from "@/components/PropertyCard";
import { SiteHeader } from "@/components/SiteHeader";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { findEquivalentBySlug, seoHreflang, siteLocales, withLocale } from "@/lib/i18n";
import { getProperties, propertyMatchesType } from "@/lib/realtyflow";

const eq = findEquivalentBySlug("no", "guide/kjope-bolig-i-spania");
const languageLinks = eq
  ? siteLocales
      .filter((locale) => eq[locale])
      .map((locale) => ({
        locale,
        href: withLocale(locale, `/${eq[locale]}`),
        current: locale === "no",
      }))
  : undefined;

export const metadata: Metadata = {
  title: "Kjøpe bolig i Spania – guide for nordmenn | Zen Eco Homes",
  description:
    "Skal du kjøpe bolig i Spania? Les om kjøpsprosessen, finansiering, skatter og kostnader. Beregn boligbudsjettet og få råd fra en norsk eiendomsrådgiver.",
  alternates: {
    canonical: "/guide/kjope-bolig-i-spania",
    languages: eq ? seoHreflang(eq) : undefined,
  },
};

const apartmentChecks = [
  "hvor høye felleskostnadene er og hva de dekker",
  "om sameiet har planlagte større vedlikeholdsarbeider",
  "om det finnes utestående gjeld knyttet til leiligheten",
  "hvilke regler som gjelder for utleie",
  "om bod, parkering og terrasse faktisk følger boligen juridisk",
  "om heis og fellesområder er tilgjengelige og i god stand",
] as const;

const faq = [
  {
    "q": "Kan nordmenn kjøpe bolig i Spania uten å bo der?",
    "a": "Ja, norske statsborgere kan som hovedregel kjøpe og eie bolig i Spania uten å være bosatt i landet. Du trenger et spansk identifikasjonsnummer (NIE) for å gjennomføre kjøpet og håndtere tilhørende skatteforpliktelser. Du må også forholde deg til spanske skatteregler for ikke-residenter dersom du ikke er skattemessig bosatt i Spania."
  },
  {
    "q": "Er det trygt å kjøpe bolig i Spania?",
    "a": "Et boligkjøp i Spania kan gjennomføres på en trygg måte, men det er viktig å undersøke eiendommen og kjøpsvilkårene grundig. Bruk en uavhengig advokat til å kontrollere eierskap, heftelser, tillatelser og kontrakter. Ved kjøp av bruktbolig bør du også vurdere en uavhengig teknisk gjennomgang."
  },
  {
    "q": "Hvor mye egenkapital trenger man for å kjøpe bolig i Spania?",
    "a": "Egenkapitalkravet avhenger av hvordan du finansierer kjøpet. Dersom en spansk bank finansierer 70 prosent av kjøpesummen, må du selv dekke de resterende 30 prosentene samt kjøpsomkostningene. For en bolig til 300 000 euro vil egenkapitalbehovet da være rundt 120 000–135 000 euro dersom omkostningene utgjør 10–15 prosent."
  },
  {
    "q": "Hvor lang tid tar det å kjøpe bolig i Spania?",
    "a": "Et bruktboligkjøp kan ofte gjennomføres i løpet av noen uker til et par måneder, avhengig av finansiering, dokumentasjon og juridiske kontroller. Ved kjøp av nybygg under oppføring avhenger overtakelsen av prosjektets fremdrift, og det kan ta flere år dersom du kjøper tidlig i byggeprosessen."
  },
  {
    "q": "Kan man kjøpe bolig i Spania uten å reise dit?",
    "a": "Ja, det er mulig å gjennomføre et boligkjøp i Spania ved å gi en advokat eller annen representant tilstrekkelig fullmakt til å handle på dine vegne. Vi anbefaler likevel at du besøker boligen og området før du bestemmer deg, slik at du får et best mulig beslutningsgrunnlag."
  },
  {
    "q": "Hva bør du sjekke før du skal kjøpe hus i Spania?",
    "a": "Før du kjøper hus i Spania, bør du undersøke boligens tekniske tilstand, tomtegrenser og vedlikeholdsbehov. Kontroller også at basseng, garasje og eventuelle tilbygg er lovlig oppført og registrert. Undersøk om eiendommen er tilknyttet offentlige forsyningsnett, og om den har felleskostnader."
  },
  {
    "q": "Hva bør du tenke på før du skal kjøpe leilighet i Spania?",
    "a": "Skal du kjøpe leilighet i Spania, bør du undersøke sameiets økonomi, felleskostnader, vedlikeholdsplaner og eventuelle utleiebegrensninger. Kontroller også om parkering, bod og terrasse følger leiligheten juridisk. Beliggenhet, solforhold og støynivå er andre viktige faktorer, særlig dersom boligen skal brukes hele året."
  }
] as const;
function PropertyShowcase({
  title,
  eyebrow,
  properties,
  href,
  linkLabel,
}: {
  title: string;
  eyebrow: string;
  properties: Awaited<ReturnType<typeof getProperties>>;
  href: string;
  linkLabel: string;
}) {
  return (
    <div style={{ marginTop: 44 }}>
      <div className="section-heading">
        <p className="eyebrow">{eyebrow}</p>
        <p className="article-item-title"><strong>{title}</strong></p>
      </div>
      {properties.length > 0 ? (
        <div className="property-grid">
          {properties.slice(0, 3).map((property, index) => (
            <PropertyCard key={property.id || index} property={property} titleAsHeading={false} />
          ))}
        </div>
      ) : (
        <p>Utvalget oppdateres løpende. Åpne boligoversikten for å se dagens tilgjengelige alternativer.</p>
      )}
      <div className="center-action" style={{ marginTop: 22 }}>
        <Link className="text-button" href={href}>
          {linkLabel} <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}

function GuidePerson({name,role,href,src,copy}:{name:string;role:string;href:string;src:string;copy:string}){return <div className="buying-guide-person"><Image src={src} alt="" width={88} height={88} unoptimized={src.startsWith("data:")} style={{borderRadius:"50%",objectFit:"cover",flexShrink:0}}/><div><p style={{margin:0}}><strong><Link href={href}>{name}</Link></strong></p><p style={{margin:"4px 0",fontSize:"0.9rem"}}>{role}</p><p style={{margin:0}}>{copy}</p></div></div>}
export default async function BuyInSpainGuidePage(){
 const inventory=await getProperties(0,"zeneco");
 const apartments=inventory.filter(p=>propertyMatchesType(p,"Leilighet")).slice(0,3);
 const villas=inventory.filter(p=>propertyMatchesType(p,"Villa")).slice(0,3);
 const townhouses=inventory.filter(p=>propertyMatchesType(p,"Rekkehus")).slice(0,3);
 const articleJsonLd={"@context":"https://schema.org","@type":"Article",headline:"Kjøpe bolig i Spania – komplett guide for nordmenn",mainEntityOfPage:"https://www.zenecohomes.com/guide/kjope-bolig-i-spania",author:{"@type":"Person",name:"Freddy Bremseth",url:"https://www.zenecohomes.com/om-oss/freddy"},dateModified:"2026-12-22",publisher:{"@type":"Organization",name:"Zen Eco Homes"}};
 return <main id="main-content" className="cornerstone-guide buying-guide-typography buying-guide-refined" style={{textAlign:"left"}}><SiteHeader languageLinks={languageLinks} showBreadcrumbs={false}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(articleJsonLd)}}/>
 <section className="section cornerstone-section buying-guide-intro"><div className="buying-guide-breadcrumb"><Breadcrumbs locale="no" currentLabel="Kjøpe bolig i Spania" /></div><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h1 style={{position:"static",transform:"none",marginTop:0}}>Kjøpe bolig i Spania – komplett guide for nordmenn</h1><div className="buying-guide-byline"><Image src="/assets/freddy-bremseth.jpg" alt="" width={44} height={44} style={{borderRadius:"50%",objectFit:"cover"}}/><div>Av <Link href="/om-oss/freddy">Freddy Bremseth</Link> · Eiendomsrådgiver<br/><small>Oppdatert 22. desember 2026</small></div></div>
          <p>
            Å kjøpe bolig i Spania skal være både inspirerende og oversiktlig. Underveis møter du gjerne mange boliger, områder og annonser – noen ganger vises den samme boligen hos flere aktører med forskjellige opplysninger. Vi hjelper deg å sortere alternativene og finne ut hva som faktisk passer.
          </p>
          <p>
            Jeg har fulgt boligkjøp tett fra begge sider, både som selger og privat kjøper. Enten du ønsker å kjøpe hus i Spania eller leilighet, viser jeg deg hvordan du går fra boligdrøm til et gjennomtenkt kjøp – med råd om områder, budsjett og kjøpsprosessen.
          </p>
          <div className="hero-actions buying-guide-actions"><Link className="contact-button" href="/eiendommer">Se boliger til salgs i Spania</Link><Link className="text-button" href="/booking?guide_origin=buying_guide">Book en uforpliktende boligprat <ArrowRight size={16}/></Link></div>
        </div>
      </section>

<div className="buying-guide-toc-wrap"><details className="buying-guide-toc"><summary>Innholdsfortegnelse</summary><nav aria-label="Innhold i guiden"><ul><li><a href="#hvordan-kjope">Hvordan kjøpe bolig i Spania?</a></li><li><a href="#etter-kjopet">Hva skjer etter boligkjøpet i Spania?</a></li><li><a href="#for-du-kjoper">Viktig å vite når du kjøper eiendom i Spania</a></li><li><a href="#boligtype">Hus, leilighet eller villa – hva passer deg?</a></li><li><a href="#feriebolig">Kjøpe feriebolig eller helårsbolig i Spania?</a></li><li><a href="#erfaringer">Mine erfaringer med å kjøpe bolig i Spania</a></li><li><a href="#faq">Vanlige spørsmål om boligkjøp i Spania</a></li></ul></nav></details></div>
<section className="section cornerstone-section" id="hvordan-kjope"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h2>Hvordan kjøpe bolig i Spania?</h2><p>Et boligkjøp i Spania følger mange av de samme prinsippene som i Norge, men det er enkelte forskjeller i hvordan kjøpet gjennomføres. Blant annet brukes reservasjonsavtaler, juridiske kontroller og notar ved sluttføringen.</p><p>Her går vi gjennom kjøpsprosessen i seks steg, fra de første forberedelsene til overtakelse av boligen.</p><div className="buying-guide-steps"><p><strong>Kjøpsprosessen kort oppsummert</strong></p><ol><li><a href="#kjopssteg-1">Budsjett og finansiering</a></li><li><a href="#kjopssteg-2">Boligsøk og visning</a></li><li><a href="#kjopssteg-3">Reservasjon og juridisk kontroll</a></li><li><a href="#kjopssteg-4">Kjøpekontrakt og NIE</a></li><li><a href="#kjopssteg-5">Signering hos notar</a></li><li><a href="#kjopssteg-6">Registrering og overtakelse</a></li></ol></div><div id="kjopssteg-1" style={{scrollMarginTop:100,marginTop:32}}><h3>1. Avklar budsjett og finansiering</h3><p>Som norsk boligkjøper i Spania bør du ta høyde for valutakursen når du setter opp budsjettet. Kjøpesummen betales i euro, og valutakursen kan endre seg fra du reserverer boligen til du gjennomfører sluttoppgjøret. Det er derfor viktig at budsjettet har tilstrekkelig margin til å tåle en eventuell svekkelse av den norske kronen.</p>
          <p>Kjøper du eksempelvis en bolig til 300 000 euro, vil en økning i eurokursen fra 11,50 til 12 kroner øke kjøpesummen målt i norske kroner med 150 000 kroner, før kjøpsomkostninger, dersom hele beløpet veksles til den nye kursen.</p>
          <p>Før du begynner å se på <Link href="/eiendommer">boliger til salgs i Spania</Link>, bør du derfor ha avklart finansieringen og satt en øvre grense for hvor mye du kan bruke på selve boligen.</p>
          <h4>Hvordan finansiere kjøpet?</h4>
          <p>Du har fire finansieringsmuligheter når du skal kjøpe eiendom i Spania:</p>
          <ul className="article-bullets"><li><strong>Egne midler:</strong> Du finansierer hele boligkjøpet uten å ta opp lån.</li><li><strong>Lån med sikkerhet i norsk bolig:</strong> Har du ledig sikkerhet i en bolig i Norge, kan du undersøke muligheten for å øke det eksisterende boliglånet.</li><li><strong>Boliglån i en spansk bank:</strong> Du tar opp lån med sikkerhet i den spanske boligen. Som ikke-resident må du normalt regne med å stille med mer egenkapital enn en kjøper som er bosatt i Spania.</li><li><strong>Lån gjennom en internasjonal bank:</strong> Enkelte banker tilbyr finansiering med sikkerhet i spansk eiendom.</li></ul>
          <p>Lånevalutaen er også et viktig hensyn. Har du inntekt i norske kroner og boliglån i euro, vil valutakursen påvirke hvor mye du betaler i renter og avdrag målt i norske kroner.</p>
          <p>I vår guide til <Link href="/guide/finansiere-bolig-i-spania">finansiering av boligkjøp i Spania</Link> går vi nærmere inn på finansieringsalternativene, krav til egenkapital og forskjellene mellom å låne i Norge og Spania.</p>
          <h4>Hva koster det å kjøpe bolig i Spania?</h4>
          <p>Ved kjøp av bolig i Spania bør du som en tommelfingerregel budsjettere med 10–15 prosent av kjøpesummen i kjøpsomkostninger. En bolig til 300 000 euro vil dermed ha en estimert totalpris på mellom 330 000 og 345 000 euro.</p>
          <p>De faktiske satsene varierer mellom de spanske regionene og avhenger av om du kjøper nybygg eller bruktbolig. Ved kjøp av nybygg fra utbygger betaler du normalt 10 prosent i merverdiavgift (IVA), samt dokumentavgift (AJD).</p>
          <p>Kjøper du bruktbolig, betaler du normalt overføringsskatt (ITP) i stedet for merverdiavgift.</p>
          <p>Tabellen nedenfor viser et eksempel på kjøpsskatter ved kjøp av en bolig til 300 000 euro på Costa Blanca og Costa Cálida.</p>
          <div className="table-wrap" style={{overflowX:"auto"}}><table style={{minWidth: 650, width:"100%", textAlign:"left"}}><thead><tr><th scope="col"><strong>Kostnad</strong></th><th scope="col"><strong>Nybygg Costa Blanca</strong></th><th scope="col"><strong>Bruktbolig Costa Blanca</strong></th><th scope="col"><strong>Nybygg Costa Cálida</strong></th><th scope="col"><strong>Bruktbolig Costa Cálida</strong></th></tr></thead><tbody><tr><th scope="row">Kjøpesum</th><td>€300 000</td><td>€300 000</td><td>€300 000</td><td>€300 000</td></tr><tr><th scope="row">Merverdiavgift (IVA)</th><td>€30 000 (10 %)</td><td>–</td><td>€30 000</td><td>–</td></tr><tr><th scope="row">Overføringsskatt (ITP)</th><td>–</td><td>€27 000 (9 %)</td><td>–</td><td>€23 250 (7,75 %)</td></tr><tr><th scope="row">Dokumentavgift (AJD)*</th><td>€4 200 (1,4 %)</td><td>–</td><td>€4 500 (1,5 %)</td><td>–</td></tr><tr><th scope="row"><strong>Totale kjøpsskatter</strong></th><td><strong>€34 200</strong></td><td><strong>€27 000</strong></td><td><strong>€34 500</strong></td><td><strong>€23 250</strong></td></tr><tr><th scope="row"><strong>Kjøpesum inkl. kjøpsskatter</strong></th><td><strong>€334 200</strong></td><td><strong>€327 000</strong></td><td><strong>€334 500</strong></td><td><strong>€323 250</strong></td></tr></tbody></table></div>
          <p><em>Beregnet med ordinære skattesatser per desember 2026, uten særskilte skattereduksjoner. Eksempelet forutsetter at skattegrunnlaget tilsvarer kjøpesummen. Ved kjøp av bruktbolig kan en høyere skattemessig referanseverdi (valor de referencia) påvirke skatten. AJD viser den ordinære prosentbaserte avgiften på kjøpsdokumentet.</em></p><p>Kilder: <a href="https://www.boe.es/buscar/act.php?id=BOE-A-1998-8202" target="_blank" rel="noopener noreferrer">Valencia-regionens skattelovgivning</a> og <a href="https://agenciatributaria.carm.es/-/novedades-en-materia-de-tributos-aprobadas-en-la-ley-de-presupuestos-generales-de-la-carm-para-el-anyo-2025" target="_blank" rel="noopener noreferrer">skattemyndighetene i Murcia</a>.</p>
          <p>I tillegg til skattene kommer kostnader til advokat, notar, registrering av eiendommen og eventuelle utgifter knyttet til finansiering og takst.</p>
          <p>Du bør dessuten ta høyde for løpende utgifter som eiendomsskatt, felleskostnader, forsikring og vedlikehold. I vår guide om <Link href="/guide/lopende-kostnader-eie-bolig-spania">hva det koster å eie bolig i Spania</Link> finner du en nærmere gjennomgang av disse kostnadene.</p>
          <h4>Beregn hvor mye bolig du har råd til i Spania</h4>
          <p>Med vår boligbudsjettkalkulator for Valencia-regionen (Costa Blanca) kan du beregne hvor mye du har råd til å kjøpe bolig for når kjøpsomkostninger og økonomisk reserve er trukket fra totalbudsjettet. For Murcia gjelder andre skattesatser, som vist i tabellen ovenfor. Du kan også justere valutakursen for å se hvordan en sterkere eller svakere krone påvirker kjøpekraften din.</p><PurchaseBudgetCalculator/></div><div id="kjopssteg-2" style={{scrollMarginTop:100,marginTop:32}}><h3>2. Finn bolig og dra på visning</h3><p>Hos Zen Eco Homes hjelper vi deg med å finne boliger som passer dine ønsker, behov og budsjett. Vi starter med en samtale der vi kartlegger hva du ser etter før vi finner aktuelle boliger og undersøker pris, tilgjengelighet og relevante boligopplysninger.</p>
          <p>Deretter planlegger vi en uforpliktende <Link href="/visningstur">visningstur til Spania</Link> hvor du får muligheten til å sammenligne boligene og bli bedre kjent med nærområdene.</p>
          <p>På visningsturen møter du meg, Freddy Bremseth. Jeg er eiendomsrådgiver med base på Costa Blanca, har selv kjøpt bolig i Spania og kjenner boligmarkedet fra Valencia i nord til La Manga i sør.</p>
          <p>Du vil også kunne få hjelp av min kollega Andrea Thorsnes Karlsen, som jobber med kundeoppfølging og informasjon til boligkjøpere. Andrea har selv erfaring med å kjøpe hus i Spania og kjenner mange av spørsmålene og vurderingene du står overfor som norsk boligkjøper.</p>
          <div className="buying-guide-people"><GuidePerson name="Freddy Bremseth" role="Eiendomsrådgiver" href="/om-oss/freddy" src="/assets/freddy-bremseth.jpg" copy="Hjelper deg med boligjakt, visninger og kjøpsprosessen på Costa Blanca."/><GuidePerson name="Andrea Thorsnes Karlsen" role="Kundeoppfølging og informasjon" href="/om-oss/andrea" src={ANDREA_PORTRAIT_DATA_URI} copy="Har selv erfaring med boligkjøp i Spania og bistår med praktiske spørsmål."/></div>
          <p>Du kan også bli bedre kjent med <Link href="/om-oss">oss i Zen Eco Homes</Link> og hvordan vi jobber.</p>
          <div className="hero-actions buying-guide-actions"><Link className="contact-button" href="/visningstur">Bestill visningstur i Spania</Link><Link className="text-button" href="/kjopsprosessen">Slik hjelper vi deg med boligkjøpet <ArrowRight size={16}/></Link></div></div><div id="kjopssteg-3" style={{scrollMarginTop:100,marginTop:32}}><h3>3. Reservasjon og juridisk kontroll</h3><p>Når du har funnet en bolig du ønsker å kjøpe i Spania, er det vanlig å inngå en reservasjonsavtale og betale et reservasjonsbeløp. Formålet er å sikre at boligen holdes av markedet i en avtalt periode, mens nødvendige undersøkelser og forberedelser gjennomføres.</p>
          <p>En reservasjonsavtale kan være juridisk bindende. Jeg anbefaler derfor at du lar en uavhengig spansk advokat gjennomgå avtalen før du signerer eller overfører penger. Dette er noe vi kan hjelpe deg med, ettersom vi har samarbeid med flere advokater.</p>
          <p>Det er viktig å avklare følgende:</p>
          <ul className="article-bullets"><li>Om reservasjonsbeløpet trekkes fra kjøpesummen.</li><li>Hvem som mottar og oppbevarer pengene.</li><li>Hvilke betalingsfrister som gjelder.</li><li>Om kjøpet er betinget av godkjent finansiering og tilfredsstillende juridisk kontroll.</li><li>Under hvilke omstendigheter du kan trekke deg og få tilbake reservasjonsbeløpet.</li></ul>
          <p>Dersom partene har inngått en avtale om såkalte <em>arras penitenciales</em>, kan kjøperen trekke seg ved å gi avkall på depositumet, mens selgeren kan trekke seg ved å tilbakebetale det dobbelte. Dette følger av <a href="https://www.boe.es/buscar/act.php?id=BOE-A-1889-4763#a1454" target="_blank" rel="noopener noreferrer">artikkel 1454 i den spanske sivilloven</a>. Regelen gjelder imidlertid ikke automatisk for alle reservasjons- og depositumsavtaler.</p>
          <h4>Hva bør advokaten kontrollere før boligkjøpet?</h4>
          <p>Et sentralt dokument ved boligkjøp i Spania er en <em>nota simple</em>, en informativ utskrift fra det spanske eiendomsregisteret, <a href="https://sede.registradores.org/site/propiedad?lang=es" target="_blank" rel="noopener noreferrer">Registro de la Propiedad</a>. Dokumentet gir blant annet informasjon om registrerte eiere, eiendommens beskrivelse og eventuelle registrerte heftelser.</p>
          <p>En nota simple er imidlertid ikke tilstrekkelig til å avklare alle juridiske forhold ved eiendommen. Advokatens undersøkelser bør blant annet omfatte:</p>
          <ul className="article-bullets"><li><strong>Eierforhold:</strong> At selgeren har juridisk rett til å selge eiendommen.</li><li><strong>Heftelser:</strong> Om det er registrert pant, utlegg, servitutter eller andre begrensninger, og hvordan disse skal håndteres.</li><li><strong>Byggetillatelser:</strong> At eventuelle tilbygg, basseng og andre bygningsmessige endringer har nødvendig dokumentasjon.</li><li><strong>Lovlig bruk:</strong> At boligen har nødvendige tillatelser eller annen påkrevd dokumentasjon for den tiltenkte bruken.</li><li><strong>Utestående kostnader:</strong> Om det finnes ubetalt eiendomsskatt, felleskostnader eller andre økonomiske forpliktelser knyttet til eiendommen.</li><li><strong>Sameiets vedtekter:</strong> Om det finnes begrensninger knyttet til blant annet utleie, ombygging eller bruk av fellesarealer.</li></ul>
          <p>Ved kjøp av bolig under oppføring bør advokaten også kontrollere byggetillatelsen, utbyggerens betalingsplan og garantiene for forskuddsbetalinger. Slike garantier er regulert i den <a href="https://www.boe.es/eli/es/l/1999/11/05/38/con" target="_blank" rel="noopener noreferrer">spanske bygningsloven, Ley 38/1999</a>.</p>
          <p>Som eiendomsrådgiver hjelper jeg deg med å koordinere de praktiske stegene i kjøpsprosessen, mens en uavhengig advokat ivaretar dine juridiske interesser.</p>
          <p>I vår guide om <Link href="/guide/juridiske-fallgruver-boligkjop-spania">juridiske fallgruver ved boligkjøp i Spania</Link> går vi nærmere inn på hvilke dokumenter som bør kontrolleres, hvilke problemer som kan oppstå, og hvordan du kan redusere risikoen ved boligkjøpet.</p></div><div id="kjopssteg-4" style={{scrollMarginTop:100,marginTop:32}}><h3>4. Kjøpekontrakt, NIE og forberedelser</h3><p>Etter at reservasjonsvilkårene og de juridiske forholdene er avklart, er det vanlig å inngå en privat kjøpekontrakt (<em>contrato privado de compraventa</em>). Kontrakten regulerer blant annet kjøpesummen, betalingsfrister, overtakelse og partenes forpliktelser.</p>
          <p>En privat kjøpekontrakt kan være juridisk bindende selv om den ikke er signert hos notar. Det er derfor viktig at advokaten gjennomgår kontrakten før du signerer.</p>
          <p>Ved kjøp av bruktbolig betales normalt den resterende kjøpesummen ved sluttoppgjøret, mens kjøp av bolig under oppføring gjerne innebærer flere delbetalinger i henhold til utbyggerens betalingsplan.</p>
          <h4>Skaff NIE-nummer så tidlig som mulig</h4>
          <p>Skal du kjøpe eiendom i Spania som utlending, trenger du et NIE-nummer (<em>Número de Identificación de Extranjero</em>) for å gjennomføre boligkjøpet og håndtere tilhørende skatteforpliktelser.</p>
          <p>Du kan søke om NIE hos spanske myndigheter i Spania eller gjennom <a href="https://www.exteriores.gob.es/Embajadas/oslo/en/ServiciosConsulares/Paginas/Consular/NIE.aspx" target="_blank" rel="noopener noreferrer">den spanske ambassaden i Oslo</a>. Det er også mulig å søke gjennom en representant med nødvendig fullmakt.</p>
          <p>Et NIE-nummer innebærer ikke at du blir skattemessig bosatt i Spania. Jeg anbefaler at du starter søknadsprosessen allerede før du har funnet boligen du ønsker å kjøpe.</p>
          <p>I vår guide om <Link href="/guide/nie-skattenummer-spania">NIE-nummer i Spania</Link> forklarer vi hvordan du søker, og hvilken dokumentasjon du trenger.</p>
          <h4>Trenger du en spansk bankkonto?</h4>
          <p>Det er ikke et generelt lovkrav å ha spansk bankkonto for å kjøpe bolig i Spania, men det kan gjøre både boligkjøpet og de løpende betalingene enklere.</p>
          <p>Da jeg selv skulle opprette bankkonto i Spania for første gang, måtte jeg møte fysisk på bankkontoret og gjennomgå dokumentasjonen der. Det var en ganske annerledes prosess enn det jeg var vant til fra Norge, hvor det meste kan ordnes digitalt med BankID.</p>
          <p>Kravene varierer mellom bankene, men du kan blant annet bli bedt om å dokumentere identitet, skattemessig bosted, inntekt og hvor pengene kommer fra. Sistnevnte kan også være aktuelt dersom du kjøper boligen uten å ta opp lån.</p>
          <p>Avklar betalingsmåte, dokumentasjonskrav og eventuelle overføringsgrenser i god tid før sluttoppgjøret. Du kan lese mer om dette i vår guide til <Link href="/guide/spansk-bankkonto-valutaveksling">spansk bankkonto og valutaveksling</Link>.</p></div><div id="kjopssteg-5" style={{scrollMarginTop:100,marginTop:32}}><h3>5. Signering og sluttoppgjør hos notar</h3><p>Boligkjøpet i Spania sluttføres normalt hos en notar, hvor kjøper og selger signerer det offentlige kjøpsdokumentet (<em>escritura pública de compraventa</em>).</p>
          <p>Notaren er en upartisk juridisk fagperson som blant annet kontrollerer partenes identitet, retten til å selge eiendommen og dokumentasjonen knyttet til handelen. Notaren gjennomgår også kjøpsvilkårene og dokumenterer hvordan kjøpesummen er betalt.</p>
          <p>Ved sluttoppgjøret betales normalt den resterende kjøpesummen, fratrukket tidligere innbetalinger. Jeg anbefaler at du gjennomgår oppgjørsoversikten sammen med advokaten din på forhånd, slik at du vet nøyaktig hvilke beløp som skal betales, og hvem som skal motta pengene.</p>
          <p>Du trenger ikke nødvendigvis å være fysisk til stede hos notaren. Dersom du har gitt advokaten eller en annen representant tilstrekkelig fullmakt (<em>poder notarial</em>), kan vedkommende signere på dine vegne.</p>
          <p>Når kjøpsdokumentet er signert og sluttoppgjøret gjennomført, får du normalt nøklene til boligen, med mindre annet er avtalt.</p>
          <p>Du kan lese mer om notarens rolle ved boligkjøp hos <a href="https://www.notariado.org/portal/web/guest/viviendas-e-inmuebles" target="_blank" rel="noopener noreferrer">det spanske notarialrådet</a>.</p></div><div id="kjopssteg-6" style={{scrollMarginTop:100,marginTop:32}}><h3>6. Registrering og overtakelse</h3><p>Etter signering hos notar skal kjøpsdokumentet registreres i det spanske eiendomsregisteret (<em>Registro de la Propiedad</em>). Registreringen gir deg som kjøper rettslig beskyttelse overfor tredjeparter. Før registreringen kan fullføres, må relevante kjøpsskatter være innbetalt og nødvendig dokumentasjon være levert.</p>
          <p>Advokaten din eller en <em>gestor</em> (administrativ rådgiver) kan håndtere disse oppgavene på dine vegne.</p></div><div className="buying-guide-callout buying-guide-info-meeting"><p><strong>Har du spørsmål om å kjøpe bolig i Spania?</strong></p><p>På våre digitale informasjonsmøter går vi gjennom kjøpsprosessen, kostnader og viktige forhold du bør kjenne til før du kjøper bolig i Spania. Du får også muligheten til å stille spørsmål direkte til oss.</p><Link className="contact-button" href="/informasjonsmote">Meld deg på informasjonsmøte</Link></div></div></section><section className="section cornerstone-section" id="etter-kjopet"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h2>Hva skjer etter boligkjøpet i Spania?</h2><p>Etter at du har overtatt boligen, er det flere praktiske forhold du må få på plass. Strøm- og vannavtaler må overføres til ditt navn, boligforsikring bør være på plass, og du må sørge for at eiendomsskatt, eventuelle felleskostnader og andre løpende avgifter blir betalt.</p>
          <p>Vi har utarbeidet en egen guide om <Link href="/magasin/etter-boligkjop-spania-skjote-strom-vann-avgifter">hva du må ordne etter boligkjøpet i Spania</Link>, hvor vi går nærmere inn på de praktiske oppgavene.</p>
          <p>Skal boligen brukes som feriebolig, bør du også vurdere hvem som skal føre tilsyn med den når du ikke er i Spania. Gjennom <a href="https://care.zenecohomes.com/" target="_blank" rel="noopener noreferrer">Zen Eco Homes Care</a> tilbyr vi nøkkeloppbevaring, boligtilsyn og praktisk oppfølging av eiendommen.</p>
          <p>Hos Zen Eco Homes avsluttes ikke kundeforholdet når du får nøklene. Vi bistår deg også med praktiske spørsmål og utfordringer som kan oppstå i tiden etter boligkjøpet.</p></div></section><section className="section cornerstone-section" id="for-du-kjoper"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h2>Viktig å vite når du kjøper eiendom i Spania</h2><p>Det spanske boligmarkedet skiller seg fra det norske på flere områder, blant annet når det gjelder boligannonser, formidling av eiendommer og dokumentasjon av boligens tekniske tilstand.</p>
          <p>Gjennom mine egne boligkjøp i Spania har jeg erfart hvor viktig det er å kjenne til disse forskjellene. Nedenfor går jeg gjennom hva du bør være oppmerksom på når du velger område, leter etter bolig og vurderer aktuelle eiendommer.</p>
          <h3>Velg riktig område før boligjakten</h3>
          <p>En av mine viktigste anbefalinger til deg som skal kjøpe bolig i Spania, er å bruke god tid på å finne riktig område. En flott bolig kompenserer sjelden for en beliggenhet som ikke passer dine behov.</p>
          <p>Et område som er attraktivt om sommeren, kan oppleves helt annerledes om vinteren. Enkelte ferieområder har et begrenset tilbud av restauranter, butikker og aktiviteter utenfor høysesongen, mens andre har et aktivt lokalsamfunn gjennom hele året.</p>
          <p>Når du vurderer hvor i Spania du skal kjøpe bolig, bør du blant annet undersøke:</p>
          <ul className="article-bullets"><li>Flyforbindelser fra Norge og avstand til flyplassen.</li><li>Tilgang til butikker, restauranter og helsetjenester.</li><li>Klima, solforhold og temperaturer gjennom året.</li><li>Boligpriser og hva du får for pengene.</li><li>Behovet for bil og tilgang til kollektivtransport.</li><li>Aktivitet og servicetilbud utenfor høysesongen.</li><li>Tilgang til skoler dersom du skal flytte til Spania med barn.</li></ul>
          <p>I vår <Link href="/guide/omradeguide-eiendomskjop-i-spania">områdeguide for eiendomskjøp i Spania</Link> sammenligner vi flere av de mest aktuelle regionene for norske boligkjøpere.</p>
          <p>Du kan også utforske <Link href="/omrader">områdene vi jobber i</Link>, hvor du finner mer detaljert informasjon om de enkelte byene, boligmarkedet og hvordan det er å bo der.</p>
          <h3>Slik skiller det spanske boligmarkedet seg fra det norske</h3>
          
          <p>
            Det spanske boligmarkedet fungerer annerledes enn det norske. Reglene for eiendomsformidling varierer mellom regionene, og boligportaler som <Link href="/magasin/idealista-finn-ikke-alltid-til-a-stole-pa">Finn og Idealista er ikke alltid til å stole på</Link> fordi annonser kan bli liggende ute selv etter at eiendommen er solgt.
          </p>
          <p>Priser og andre opplysninger kan også være utdaterte.</p>
          <p>
            Da jeg kjøpte min første leilighet i Spania, opplevde jeg selv hvor vanskelig det kunne være å vite hvilke opplysninger som faktisk stemte. Heldigvis hadde jeg en lokal rådgiver som kunne rydde opp i informasjonen og svare på spørsmål underveis.
          </p>
          <p>
            Derfor mener jeg det er en fordel å ha én rådgiver som kjenner området, kan kontrollere at opplysningene stemmer og hjelpe deg med å finne boliger som faktisk er aktuelle.
          </p>
          <p>
            Les også hvorfor en <Link href="/magasin/hvorfor-god-eiendomsradgiver-er-viktig">god eiendomsrådgiver er viktig</Link>.
          </p>

          <h3>Undersøk boligens tekniske tilstand</h3>
          <p>Ved kjøp av bruktbolig i Spania bør du undersøke boligens tekniske tilstand grundig. Ikke legg til grunn at du får den samme typen tilstandsrapport som du er vant til ved boligkjøp i Norge.</p>
          <p>Vær oppmerksom på:</p>
          <ul className="article-bullets"><li>Fukt, ventilasjon og isolasjon.</li><li>Tilstanden på vannrør og elektriske installasjoner.</li><li>Vinduer, klimaanlegg og oppvarmingsmuligheter.</li><li>Tak, terrasser og tegn til vanninntrenging.</li><li>Vedlikeholdsbehov og forventede utbedringskostnader.</li></ul>
          <p>
            Jeg har selv overtatt en bruktbolig i Spania som tilsynelatende var i god stand. Likevel måtte store deler av gulvet rives på grunn av problemer med vannrørene. Denne erfaringen betyr ikke at det er risikabelt å kjøpe bruktbolig, men viser hvor viktig det er å undersøke boligens tekniske tilstand og tidligere ombygginger før du binder deg.
          </p>
          <div id="boligannonse" style={{scrollMarginTop:100}}>
        <div className="section-heading">
          <h3>Hva bør man se etter i en boligannonse?</h3>
          <p>
            Mange som vurderer å kjøpe bolig i Spania starter naturligvis med faktorer som solforhold, basseng og avstand til strand og flyplass. Men det er minst like viktig å se på forholdene som kan påvirke kostnader og vedlikehold. I vår artikkel om <Link href="/magasin/det-du-ikke-ser-i-boligannonsen">7 ting du bør sjekke i en boligannonse i Spania</Link> går vi nærmere inn på hva du bør undersøke før du bestemmer deg for en bolig.
          </p>
        </div>
        <div className="proof-grid">
          <article>
            <h4>Energimerking</h4>
            <p>En svak energiklasse kan bety høyere strømforbruk og større behov for oppgraderinger senere. Dette blir også mer relevant i takt med strengere krav til energieffektivitet i europeiske bygg.</p>
          </article>
          <article>
            <h4>Felleskostnader</h4>
            <p>Sjekk hvor høye de er, hva de dekker og om sameiet har planlagt større arbeider. Et lavt månedsbeløp er ikke nødvendigvis positivt dersom det samtidig ligger større vedlikehold foran.</p>
          </article>
          <article>
            <h4>Oppgitt areal</h4>
            <p>Skill mellom boareal, terrasse, tomt og eventuelle fellesarealer. Tallene i annonsen kan være presentert på ulike måter og bør sammenlignes med den offisielle dokumentasjonen.</p>
          </article>
          <article>
            <h4>Lovlighet og registrering</h4>
            <p>Tilbygg, basseng, innglassede terrasser eller andre endringer bør være korrekt godkjent og registrert. Dette er ikke alltid synlig i annonsen og bør kontrolleres før kjøpet.</p>
          </article>
          <article>
            <h4>Gjeld og heftelser</h4>
            <p>En bolig kan ha lån, utestående krav eller andre heftelser knyttet til seg. Dette må undersøkes gjennom blant annet eiendomsregisteret før du går videre.</p>
          </article>
          <article>
            <h4>Byggeår og større oppgraderinger</h4>
            <p>Eldre boliger kan være gode kjøp, men det er viktig å vite hva som er gjort av oppgraderinger på for eksempel strøm, rør, tak og klimaanlegg.</p>
          </article>
          <article>
            <h4>Tilgjengelighet og pris</h4>
            <p>Bekreft at boligen fortsatt er til salgs og at prisantydningen er oppdatert. I et marked der samme bolig kan ligge hos flere meglere samtidig, kan informasjonen variere fra annonse til annonse.</p>
          </article>
        </div>
      </div></div></section>      <section className="section cornerstone-section" id="boligtype">
        <div className="section-heading">
          <h2>Hus, leilighet eller villa – hva passer deg?</h2>
          <p>
            Om du bør kjøpe hus i Spania eller velge en leilighet, handler om langt mer enn bare pris og størrelse. Forskjellene ligger også i hvor mye vedlikehold du ønsker, hvor mye privatliv du trenger, hvilke felleskostnader du er komfortabel med og hvordan du faktisk skal bruke boligen.
          </p>
        </div>
        <div className="section-heading" style={{ marginTop: 34 }}>
          <h3>Kjøpe hus i Spania</h3>
          <p>
            Å kjøpe hus i Spania gir ofte fordeler som mer privatliv og mindre avhengighet av fellesarealer og sameieregler. Det er også vanlig at hus har lavere fellesutgifter.
          </p>
          <p>
            Samtidig innebærer et hus ofte større ansvar enn en leilighet. Du må selv sørge for vedlikehold av blant annet tak, fasade, uteområder og tekniske installasjoner. Har boligen privat basseng, kommer også rengjøring og vedlikehold av dette i tillegg. Før du kjøper et spansk hus, bør du undersøke:
          </p>
          <ul className="article-bullets">
            <li><strong>Vedlikehold:</strong> Hvilken stand er tak, fasade, basseng og tekniske installasjoner i?</li>
            <li><strong>Felleskostnader:</strong> Ligger boligen i en urbanisasjon med fellesutgifter og egne regler?</li>
            <li><strong>Tomt og tilbygg:</strong> Er basseng, garasje og eventuelle utvidelser lovlig oppført og registrert?</li>
            <li><strong>Infrastruktur:</strong> Er vann, avløp og strøm tilkoblet ordinære forsyningsnett, eller har eiendommen egne løsninger?</li>
          </ul>
        </div>

        <PropertyShowcase
          eyebrow="Utvalgte rekkehus"
          title="Tre rekkehus fra boligoversikten"
          properties={townhouses}
          href="/eiendommer?q=&type=Rekkehus&minPrice=&maxPrice=&bedrooms=&bathrooms=&lifestyle=&minSize="
          linkLabel="Se alle rekkehus"
        />

        <div className="section-heading" style={{ marginTop: 50 }}>
          <h3>Kjøpe leilighet i Spania</h3>
          <p>
            Å kjøpe leilighet i Spania kan være et godt alternativ dersom du ønsker en lettstelt bolig med mindre ansvar for utvendig vedlikehold. Mange leilighetsbygg har også felles basseng, grøntområder og andre fasiliteter som kan være kostbare å ha alene.
          </p>
          <p>
            Før du bestemmer deg for å kjøpe leilighet i Spania, bør du imidlertid undersøke sameiets økonomi og hvilke regler som gjelder for bruk av boligen. Felleskostnadene kan være høye, spesielt i bygg med mange fasiliteter. Det er også verdt å undersøke hvorvidt bygget har planlagte rehabiliteringer, som i så fall kan føre til ekstra innbetalinger utover de vanlige felleskostnadene.
          </p>
          <p>Ved kjøp av leilighet i Spania bør du sjekke følgende i forkant:</p>
          <ul className="article-bullets">
            {apartmentChecks.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>

        <PropertyShowcase
          eyebrow="Utvalgte leiligheter"
          title="Tre leiligheter fra boligoversikten"
          properties={apartments}
          href="/eiendommer?q=&type=Leilighet&minPrice=&maxPrice=&bedrooms=&bathrooms=&lifestyle=&minSize="
          linkLabel="Se alle leiligheter"
        />

        <div className="section-heading" style={{ marginTop: 50 }}>
          <h3>Villa eller finca – hva er forskjellen?</h3>
          <p>En villa og finca kan ved første øyekast ligne på hverandre, men det er likevel noen markante forskjeller.</p>
          <ul className="article-bullets">
            <li><strong>Villa:</strong> Ligger gjerne i et etablert boligområde eller en urbanisasjon.</li>
            <li><strong>Finca:</strong> Er en landlig eiendom med større tomt og større avstand til naboer.</li>
          </ul>
          <p>
            En finca kan gi langt mer plass for pengene, og det kan være et spennende alternativ hvis du ønsker stor tomt, mer privatliv eller kanskje plass til appelsintrær, oliventrær eller en liten vingård.
          </p>
          <p>
            Slike eiendommer finnes særlig i <Link href="/omrader/innlandet">innlandet i Alicante</Link>, hvor prisnivået ofte er lavere enn langs kysten. Ulempen med en finca er at man får lengre avstand til strand og internasjonale miljøer.
          </p>
          <p>
            Vurderer du å kjøpe en ubebygd tomt og bygge din egen bolig? Da er det flere forhold du bør undersøke før kjøpet. Les vår <Link href="/guide/guide-tomtekjop-bygging-i-spania">guide til tomtekjøp og bygging i Spania</Link> for mer om regulering, byggbarhet, tillatelser og kostnader.
          </p>
        </div>

        <PropertyShowcase
          eyebrow="Utvalgte villaer"
          title="Tre villaer fra boligoversikten"
          properties={villas}
          href="/eiendommer?q=&type=Villa&minPrice=&maxPrice=&bedrooms=&bathrooms=&lifestyle=&minSize="
          linkLabel="Se alle villaer"
        />

        <div className="section-heading" style={{ marginTop: 50 }}>
          <h3>Nybygg eller bruktbolig?</h3>
          <p>
            Forskjellen mellom nybygg og bruktbolig handler først og fremst om hva du kjøper, når du kan overta, og hvor mye usikkerhet du er komfortabel med. Med bruktbolig kan du se nøyaktig hva du kjøper, overta raskere og velge blant et større utvalg av boliger.
          </p>
          <p>
            Nybygg gir på sin side moderne standard, mindre vedlikeholdsbehov og bedre forutsigbarhet rundt boligens tekniske tilstand. Det siste er noe jeg mener er lett å undervurdere.
          </p>
          
          <p>
            Vil du lese mer om hva du bør vite når du vurderer å kjøpe ny bolig i Spania? Se vår <Link href="/guide/nybygg-i-spania">guide til nybygg i Spania</Link>.
          </p>
        </div>

        <div className="table-wrap" style={{overflowX:"auto"}}>
          <table style={{minWidth: 480, width:"100%", textAlign:"left"}}>
            <thead>
              <tr><th scope="col">Tema</th><th scope="col">Nybygg</th><th scope="col">Bruktbolig</th></tr>
            </thead>
            <tbody>
              <tr><th scope="row">Overtakelse</th><td data-label="Nybygg">Fra noen få måneder til opptil 24 måneder, avhengig av prosjektets fremdrift.</td><td data-label="Bruktbolig">Kan ofte overtas kort tid etter at kjøpet er gjennomført</td></tr>
              <tr><th scope="row">Skatt ved kjøp</th><td data-label="Nybygg">Normalt 10 % IVA (merverdiavgift) og dokumentavgift (AJD)</td><td data-label="Bruktbolig">ITP (overføringsavgift), som varierer etter region og situasjon</td></tr>
              <tr><th scope="row">Betaling</th><td data-label="Nybygg">Ved kjøp før ferdigstillelse betales kjøpesummen ofte i flere omganger</td><td data-label="Bruktbolig">Vanligvis depositum først og resten ved signering hos notar</td></tr>
              <tr><th scope="row">Vedlikehold</th><td data-label="Nybygg">Vanligvis mindre vedlikehold de første årene</td><td data-label="Bruktbolig">Avhenger av boligens alder, tilstand og tidligere vedlikehold</td></tr>
              <tr><th scope="row">Teknisk risiko</th><td data-label="Nybygg">Nye installasjoner og lovbestemte garantier gir bedre forutsigbarhet</td><td data-label="Bruktbolig">Eldre installasjoner og skjulte feil kan føre til uventede kostnader</td></tr>
              <tr><th scope="row">Tilpasninger</th><td data-label="Nybygg">Ofte mulig å velge enkelte materialer og løsninger under byggeprosessen</td><td data-label="Bruktbolig">Du kjøper i hovedsak boligen slik den står</td></tr>
            </tbody>
          </table>
        </div>

      </section>

<section className="section cornerstone-section" id="feriebolig"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h2>Kjøpe feriebolig eller helårsbolig i Spania?</h2><p>Skal du kjøpe feriebolig i Spania eller planlegger du å flytte dit permanent? Hvordan du skal bruke boligen, har betydning for både valg av beliggenhet, løpende kostnader og hvilke skatteregler som gjelder for deg.</p>
          <p>Skal boligen primært brukes i ferier, kan nærhet til flyplass, strand og restauranter være viktig. Skal du <Link href="/guide/flytte-til-spania">flytte til Spania</Link>, bør du i større grad vurdere hvordan området fungerer gjennom hele året, samt tilgang til helsetjenester, butikker, skoler og andre servicetilbud.</p>
          <div className="table-wrap" style={{overflowX:"auto"}}><table style={{minWidth: 480, width:"100%", textAlign:"left"}}><thead><tr><th scope="col"><strong>Tema</strong></th><th scope="col"><strong>Feriebolig</strong></th><th scope="col"><strong>Helårsbolig</strong></th></tr></thead><tbody><tr><th scope="row">Beliggenhet</th><td>Enkel adkomst og ferietilbud</td><td>Infrastruktur og helårstilbud</td></tr><tr><th scope="row">Løpende kostnader</th><td>Utgifter også når boligen står tom</td><td>Høyere forbruk ved kontinuerlig bruk</td></tr><tr><th scope="row">Vedlikehold</th><td>Eventuelt behov for eksternt boligtilsyn</td><td>Løpende oppfølging</td></tr><tr><th scope="row">Skatt</th><td>Ofte beskatning som ikke-resident</td><td>Beskatning avhenger av skattemessig bosted</td></tr><tr><th scope="row">Utleie</th><td>Mulighet for inntekter mellom egne opphold</td><td>Avhenger av bruk og gjeldende regelverk</td></tr></tbody></table></div>
          <h3>Skatt på feriebolig og helårsbolig i Spania</h3>
          <p>Er du skattemessig bosatt i Norge og eier en feriebolig i Spania, må du normalt betale spansk skatt på en beregnet inntekt fra boligen, selv om du ikke leier den ut. Denne skatten omfattes av IRNR (<em>Impuesto sobre la Renta de no Residentes</em>) og rapporteres gjennom Modelo 210.</p>
          <p>For personer som er skattemessig bosatt i Norge, er skattesatsen 19 prosent av den beregnede inntekten. Inntektsgrunnlaget utgjør normalt 1,1 eller 2 prosent av eiendommens kommunale takstverdi (<em>valor catastral</em>), avhengig av når takstverdiene ble revidert.</p>
          <p>For en feriebolig med en kommunal takstverdi på 100 000 euro, som du eier hele året uten å leie den ut, vil dette tilsvare en årlig skatt på 209 eller 380 euro. Kommunal eiendomsskatt (IBI) kommer i tillegg.</p>
          <p>Du finner mer informasjon hos <a href="https://sede.agenciatributaria.gob.es/Sede/no-residentes/irnr-sin-establecimiento-permanente/cuestiones-especificas-sobre-tributacion-inmuebles/renta-imputada-inmueble-urbano-uso-propio.html" target="_blank" rel="noopener noreferrer">den spanske skattemyndigheten, Agencia Tributaria</a>.</p>
          <p>Flytter du permanent til Spania, kan du bli skattemessig bosatt der og omfattes av andre skatteregler. Oppholder du deg i Spania i mer enn 183 dager i løpet av et kalenderår, er dette ett av kriteriene for skattemessig bosted. Også hvor du har dine økonomiske interesser, kan ha betydning.</p>
          <p>Så lenge du er skattemessig bosatt i Norge, skal du også oppgi eiendommen i den norske skattemeldingen. Les mer om <a href="https://www.skatteetaten.no/person/skatt/hjelp-til-riktig-skatt/bolig-og-eiendeler/bolig-eiendom-tomt/formuesverdi/eiendom-i-utlandet/" target="_blank" rel="noopener noreferrer">eiendom i utlandet hos Skatteetaten</a>.</p>
          <h3>Skal du leie ut ferieboligen?</h3>
          <p>Dersom du planlegger å finansiere deler av boligkostnadene gjennom utleie, bør du undersøke utleiemulighetene før du kjøper.</p>
          <p>Reglene for turistutleie varierer mellom regioner og kommuner. Fra 3. april 2025 må boligeiere som ønsker å starte turistutleie i eiendommer omfattet av den spanske sameieloven, som hovedregel også innhente uttrykkelig godkjenning fra sameiet.</p>
          <p>I tillegg til skatt på leieinntektene bør du ta høyde for kostnader til rengjøring, administrasjon, vedlikehold og perioder uten leieinntekter.</p>
          <p>Jeg anbefaler derfor at du ikke baserer finansieringen av boligkjøpet på forventede leieinntekter før du har fått bekreftet at boligen kan leies ut lovlig, og undersøkt hvilke kostnader utleien innebærer.</p></div></section><section className="section cornerstone-section" id="erfaringer"><div className="section-heading" style={{textAlign:"left",alignItems:"flex-start"}}><h2>Mine erfaringer med å kjøpe bolig i Spania</h2><p>Jeg har selv vært gjennom flere boligkjøp i Spania og kjenner markedet både som privat kjøper og eiendomsrådgiver. En av de viktigste erfaringene jeg har gjort meg, er hvor mye bedre beslutningsgrunnlag man får ved å bruke tid på forberedelsene.</p>
          <p>Da familien min og jeg skulle finne en olivengård i Spania, reiste vi rundt i flere områder, blant annet i Andalucía, før vi til slutt fant eiendommen vår i Biar i Alicante-provinsen. I dag har vi en eiendom med rundt 1 500 oliventrær. I 2025 flyttet vi permanent tilbake til Spania og bosatte oss i Benidorm.</p>
          <p>Jeg har også bodd rundt tre og et halvt år i Ciudad Quesada på Costa Blanca sør, hvor jeg blant annet hadde ansvar for utleie av rundt ti boliger. Det har gitt meg god innsikt i hvordan beliggenhet, sesongvariasjoner og boligstandard påvirker både bokvalitet og utleiemuligheter.</p>
          <p>Mitt viktigste råd til deg som vurderer å kjøpe bolig i Spania, er å ikke la deg blende av en flott boligannonse eller føle deg presset til å ta en rask beslutning. Bruk tid på å bli kjent med området, sammenlign alternativene og still spørsmål.</p>
          <p>For min egen del er det ikke de praktiske utfordringene ved boligkjøpene jeg husker best, men hvor mye glede jeg har hatt av å eie bolig i Spania.</p><aside className="buying-guide-author" aria-label="Om forfatteren"><p><strong>Om forfatteren</strong></p><GuidePerson name="Freddy Bremseth" role="Eiendomsrådgiver i Zen Eco Homes" href="/om-oss/freddy" src="/assets/freddy-bremseth.jpg" copy="Freddy har selv gjennomført flere boligkjøp i Spania og har erfaring med eierskap, boligutleie og det å bo fast i landet."/></aside><p><Link href="/kontakt-oss">Kontakt oss</Link> · <Link href="/kundeomtaler">Se hva tidligere kunder sier om oss</Link></p></div></section><section className="section cornerstone-section" id="faq"><div className="section-heading" style={{textAlign:"left"}}><h2>Vanlige spørsmål om boligkjøp i Spania</h2></div><div className="faq-accordion">{faq.map((item,index)=><details key={item.q} open={index===0}><summary><h3>{item.q}</h3></summary><p>{item.a}</p></details>)}</div><aside className="buying-guide-more"><p className="buying-guide-box-title">Utforsk våre guider om Spania</p><p>Vil du vite mer om finansiering, boligkostnader, områder eller hvordan det er å bo i Spania? I våre guider finner du praktisk informasjon for deg som vurderer å kjøpe eller eie bolig i landet.</p><Link className="text-button" href="/guide">Se alle våre Spania-guider <ArrowRight size={16}/></Link></aside></section><Footer/></main>;
}
