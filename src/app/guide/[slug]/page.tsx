import type { Metadata } from "next";
import Image from "next/image";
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

  return (
    <main>
      <SiteHeader languageLinks={homeLanguageLinks("no")} />
      {slug === "omradeguide-eiendomskjop-i-spania" ? (
        <div className="cornerstone-guide">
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
      ) : slug === "spansk-bankkonto-valutaveksling" ? (
        <div className="bank-guide-typography-pilot">
          <ArticleView article={article} />
          <style>{`.bank-guide-typography-pilot { font-family: var(--font-sans), sans-serif; }
.bank-guide-typography-pilot .article-hero h1, .bank-guide-typography-pilot .article-main h2, .bank-guide-typography-pilot .article-main h3 { font-family: var(--font-display), serif; font-weight: 500; max-width: 100%; }
.bank-guide-typography-pilot .article-hero h1 { font-size: clamp(2.25rem, 1.5rem + 2vw, 3.25rem); line-height: 1.12; max-width: 800px; margin-bottom: 24px; }
.bank-guide-typography-pilot .article-hero > p:not(.eyebrow) { max-width: 800px; font-size: clamp(1.0625rem, .97rem + .25vw, 1.1875rem); line-height: 1.65; margin-top: 0; }
.bank-guide-typography-pilot .article-main { max-width: 800px; color: #172027; }
.bank-guide-typography-pilot .article-intro, .bank-guide-typography-pilot .article-section, .bank-guide-typography-pilot .article-faq, .bank-guide-typography-pilot .article-next-steps { max-width: 100%; }
.bank-guide-typography-pilot .article-intro { padding-bottom: 0; }
.bank-guide-typography-pilot .article-intro > p, .bank-guide-typography-pilot .article-section > p, .bank-guide-typography-pilot .article-bullets li { font-size: clamp(1rem, .95rem + .13vw, 1.0625rem); line-height: 1.75; color: #172027; }
.bank-guide-typography-pilot .article-intro > p { font-size: clamp(1.0625rem, .97rem + .25vw, 1.1875rem); line-height: 1.65; }
.bank-guide-typography-pilot .article-intro > p, .bank-guide-typography-pilot .article-section > p { margin: 0 0 16px; }
.bank-guide-typography-pilot .article-intro > p:last-child, .bank-guide-typography-pilot .article-section > p:last-child { margin-bottom: 0; }
.bank-guide-typography-pilot .article-section { margin-top: 40px; padding-top: 0; }
.bank-guide-typography-pilot .article-main h2 { font-size: clamp(1.75rem, 1.375rem + 1vw, 2.25rem); line-height: 1.2; margin: 0 0 16px; }
.bank-guide-typography-pilot .article-section h3 { font-size: clamp(1.4375rem, 1.3rem + .375vw, 1.625rem); line-height: 1.25; margin: 28px 0 12px; }
.bank-guide-typography-pilot .article-section h4 { font-family: var(--font-sans), sans-serif; font-size: clamp(1.125rem, 1.08rem + .13vw, 1.1875rem); font-weight: 600; line-height: 1.4; margin: 24px 0 10px; }
.bank-guide-typography-pilot .article-section > p a, .bank-guide-typography-pilot .article-intro > p a, .bank-guide-typography-pilot .article-bullets a { color: #0B4F59; text-decoration: underline; text-decoration-color: #719497; text-decoration-thickness: 1px; text-underline-offset: 4px; }
.bank-guide-typography-pilot .article-main figcaption, .bank-guide-typography-pilot .article-main .article-table-caption { font-size: .8125rem; line-height: 1.5; }
@media (max-width: 640px) {
.bank-guide-typography-pilot .article-hero, .bank-guide-typography-pilot .article-shell { padding-inline: 20px; }
.bank-guide-typography-pilot .article-hero h1 { font-size: 2.5rem; margin-bottom: 20px; }
.bank-guide-typography-pilot .article-section { margin-top: 32px; }
.bank-guide-typography-pilot .article-main h2 { font-size: 2rem; margin-bottom: 14px; }
.bank-guide-typography-pilot .article-section h3 { margin-top: 24px; }
.bank-guide-typography-pilot .article-section h4 { margin-top: 20px; }
}
.bank-guide-typography-pilot .article-main :is(.article-intro, .article-section) > p, .bank-guide-typography-pilot .article-main .article-bullets li { color: #172027 !important; }
.bank-guide-typography-pilot .article-section > p a:hover, .bank-guide-typography-pilot .article-intro > p a:hover, .bank-guide-typography-pilot .article-bullets a:hover { text-decoration-color: #0B4F59; }
@media (min-width: 981px) {
.bank-guide-typography-pilot .article-hero h1 { font-size: 4rem; }
.bank-guide-typography-pilot .article-hero > p:not(.eyebrow), .bank-guide-typography-pilot .article-intro > p { font-size: 1.25rem; }
.bank-guide-typography-pilot .article-section > p, .bank-guide-typography-pilot .article-bullets li { font-size: 1.125rem; line-height: 1.8; }
.bank-guide-typography-pilot .article-intro > p, .bank-guide-typography-pilot .article-section > p { margin-bottom: 22px; }
.bank-guide-typography-pilot .article-intro > p:last-child, .bank-guide-typography-pilot .article-section > p:last-child { margin-bottom: 0; }
.bank-guide-typography-pilot .article-section { margin-top: 56px; }
.bank-guide-typography-pilot .article-main h2 { font-size: 2.75rem; margin-bottom: 20px; }
.bank-guide-typography-pilot .article-section h3 { font-size: 1.75rem; margin: 36px 0 16px; }
.bank-guide-typography-pilot .article-section h4 { font-size: 1.25rem; margin: 28px 0 12px; }
}

.bank-guide-typography-pilot .article-hero h1, .bank-guide-typography-pilot .article-main h2 { letter-spacing: -0.025em; }
.bank-guide-typography-pilot :is(.article-hero, .article-shell) :is(h1,h2,h3,h4,p,li) { hyphens: none !important; -webkit-hyphens: none !important; word-break: normal; overflow-wrap: normal; }
@media (max-width: 640px) {
.bank-guide-typography-pilot .article-intro > p, .bank-guide-typography-pilot .article-section > p { margin-bottom: 20px; }
.bank-guide-typography-pilot .article-section { margin-top: 40px; }
.bank-guide-typography-pilot .article-main h2 { margin-bottom: 18px; }
.bank-guide-typography-pilot .article-section h3 { margin-top: 28px; }
}
@media (min-width: 981px) {
.bank-guide-typography-pilot .article-intro > p, .bank-guide-typography-pilot .article-section > p { margin-bottom: 26px; }
.bank-guide-typography-pilot .article-section { margin-top: 64px; }
.bank-guide-typography-pilot .article-main h2 { margin-bottom: 24px; }
.bank-guide-typography-pilot .article-section h3 { margin-top: 40px; }
}
`}</style>
        </div>
      ) : <ArticleView article={article} />}
      <Footer />
    </main>
  );
}
