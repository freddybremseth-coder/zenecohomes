import type { Metadata } from "next";
import Image from "next/image";
import { RefinedGuide } from "@/components/RefinedGuide";
import { ANDREA_PORTRAIT_DATA_URI } from "@/lib/andreaPortrait";
import { SpainAreaGuide } from "@/components/SpainAreaGuide";
import { notFound } from "next/navigation";

import { ArticleView, buildArticleMetadata } from "@/components/ArticleView";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import { homeLanguageLinks } from "@/lib/i18n";
import { articleSilo, articlesInSilo, getMagazineArticle } from "@/lib/magazine";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return articlesInSilo("guide").map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getMagazineArticle(slug);
  if (!article || articleSilo(article) !== "guide") {
    return { title: "Artikkel ikke funnet | Zen Eco Homes" };
  }
  if (slug === "omradeguide-eiendomskjop-i-spania") {
    return { title: "Hvor er det best å kjøpe eiendom i Spania? | Zen Eco Homes", description: "Finn riktig område i Spania for boligkjøp. Sammenlign klima, pris, reisevei og norsk miljø i Costa Blanca, Costa del Sol, innlandet og øyene.", alternates: { canonical: "/guide/omradeguide-eiendomskjop-i-spania" } };
  }
  return buildArticleMetadata(article);
}

export default async function GuideArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getMagazineArticle(slug);
  if (!article || articleSilo(article) !== "guide") {
    notFound();
  }

  if (slug === "boliglan-spansk-bank-nordmenn") return <RefinedGuide article={article} author={{name:"Freddy Bremseth",href:"/om-oss/freddy",image:"/assets/freddy-bremseth.jpg",role:"Eiendomsrådgiver i Zen Eco Homes",bio:"Freddy har selv gjennomført flere boligkjøp i Spania og har personlig erfaring med boliglån gjennom spansk bank. Han har erfaring med eierskap, boligutleie og det å bo fast i landet. Som eiendomsrådgiver hjelper han norske boligkjøpere med å finne aktuelle boliger og navigere i den spanske kjøpsprosessen."}} />;

  if (slug === "finansiere-bolig-i-spania") return <RefinedGuide article={article} author={{name:"Andrea Thorsnes Karlsen",href:"/om-oss/andrea",image:ANDREA_PORTRAIT_DATA_URI,role:"Zen Eco Homes",bio:"Andrea har selv erfaring med boligkjøp i Spania og er i gang med forberedelsene til å flytte permanent til landet. Hun har førstehåndserfaring med finansiering gjennom spansk bank, dokumentasjonskrav og praktiske avklaringer i forbindelse med boligkjøp og flytting."}} />;

  return (
    <main>
      <SiteHeader languageLinks={homeLanguageLinks("no")} />
      {slug === "omradeguide-eiendomskjop-i-spania" ? (
        <div className="cornerstone-guide editorial-typography">
          <section className="page-hero compact-hero image-hero cornerstone-hero area-guide-hero">
            <Image className="area-guide-hero-image" src="/assets/areas.jpg" alt="" fill priority quality={50} sizes="100vw" aria-hidden="true" />
            <div className="cornerstone-hero-layout">
              <div className="cornerstone-hero-copy">
                <p className="eyebrow">Områdeguide · Oppdatert 15. september 2026</p>
                <h1>Hvor er det best å kjøpe eiendom i Spania?</h1>
              </div>
            </div>
          </section>
          <nav className="guide-index-band cornerstone-index" aria-label="Innhold i områdeguiden">
            <div>
              <span>På denne siden:</span>
              <a href="#oversikt">Områdene i Spania</a>
              <a href="#valg-omrade">Slik velger du område</a>
              <a href="#faq">FAQ</a>
            </div>
          </nav>
          <SpainAreaGuide />
        </div>
      ) : <div className="editorial-typography"><ArticleView article={article} /></div>}
      <Footer />
    </main>
  );
}
