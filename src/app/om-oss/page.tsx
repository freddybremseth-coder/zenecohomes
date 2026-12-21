import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { Testimonials } from "@/components/Testimonials";
import { homeLanguageLinks } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Om Zen Eco Homes | Norsk eiendomsrådgivning i Spania",
  description: "Bli kjent med Zen Eco Homes og hvordan vi hjelper boligkjøpere med områdevalg, shortlist, visning, kjøpsprosess, overtakelse og oppfølging i Spania.",
  alternates: { canonical: "/om-oss", languages: {
        "nb-NO": "/om-oss",
        "en": "/en/about-us",
        "de-DE": "/de/ueber-uns",
        "es-ES": "/es/sobre-nosotros",
        "x-default": "/om-oss"
    } },
};

export default function AboutPage() {
  return <main className="about-page remaining-typography"><SiteHeader languageLinks={homeLanguageLinks("no")} />
    <section className="page-hero compact-hero"><p className="eyebrow">Om Zen Eco Homes</p><h1>Rådgivning først. Boligen etterpå.</h1><p>Vi hjelper kjøpere å sortere område, budsjett, boligtype og prosess før de binder seg til en konkret eiendom.</p></section>
    <section className="section about-intro">
      <div>
        <p className="eyebrow">Arbeidsmåten</p>
        <h2>Vi starter med beslutningen – ikke med annonsen</h2>
        <p>
          Behov, område og budsjett avklares før vi lager shortlist. Deretter følger boligsøk, visning, relevante kontroller, notar, overtakelse og oppfølging etter kjøpet.
        </p>
        <Link className="text-button" href="/kjopsprosessen">Se hele kjøpsprosessen <ArrowRight size={16}/></Link>
      </div>
      <aside className="about-process-panel">
        <p className="eyebrow">Fra første samtale</p>
        <div><span>01</span><p>Behov og totalbudsjett</p></div>
        <div><span>02</span><p>Område og boligtype</p></div>
        <div><span>03</span><p>Shortlist og visning</p></div>
        <div><span>04</span><p>Kjøp, overtakelse og oppfølging</p></div>
      </aside>
    </section>

    <section className="section about-team-section">
      <div className="section-heading">
        <p className="eyebrow">Menneskene bak</p>
        <h2>Rådgivning, kunder og digital synlighet</h2>
        <p>Zen Eco Homes kombinerer lokal eiendomsrådgivning med innhold og systemer som skal gjøre kjøpsreisen enklere å forstå.</p>
        <Link className="contact-button" href="/kontakt-oss">Kontakt oss <ArrowRight size={16}/></Link>
      </div>
      <div className="about-team-grid">
        <article>
          <span>Eiendomsrådgivning</span>
          <h3>Freddy Bremseth</h3>
          <p>
            Freddy er eiendomsrådgiver med base på Costa Blanca og hjelper nordmenn med å finne riktig
            område, bolig og vei gjennom kjøpsprosessen i Spania. Han kombinerer lokal markedskunnskap med
            bakgrunn fra salg, teknologi, web, foto og kommunikasjon.
          </p>
          <p>
            Utdannings- og fagbakgrunnen omfatter BI, IT Akademiet, EDB-skolen, Google, Ecademy og
            Selgerskolen, i tillegg til ett år foto og ett år mediedesign ved Idefagskolen. Den bredden bruker
            han til å gjøre komplekse valg enklere å forstå og til å gi kundene et bedre beslutningsgrunnlag.
          </p>
          <Link className="text-button" href="/om-oss/freddy">Les om Freddy <ArrowRight size={16}/></Link>
        </article>
        <article>
          <span>Kunder · Markedsføring · SEO</span>
          <h3>Andrea Thorsnes Karlsen</h3>
          <p>
            Andrea arbeider med kundeoppfølging, markedsføring, SEO, nettside og innhold. Målet er at
            boligkjøpere skal finne riktig informasjon tidligere og få en enklere vei fra research til
            rådgivning.
          </p>
          <p>
            Hun kombinerer egen erfaring som boligkjøper i Spania med bakgrunn fra forretningsutvikling,
            kundereise og digital synlighet – og hjelper kundene med å forstå områder, sortere muligheter og
            finne et tydelig neste steg.
          </p>
          <Link className="text-button" href="/om-oss/andrea">Les Andreas historie <ArrowRight size={16}/></Link>
        </article>
      </div>
    </section>
    <Testimonials heading="Hva kundene sier om oss" />
    <Footer />
  </main>;
}
