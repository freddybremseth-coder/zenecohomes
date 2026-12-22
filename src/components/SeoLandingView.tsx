import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Footer } from "@/components/Footer";
import { SiteHeader } from "@/components/SiteHeader";
import type { SeoLandingPage } from "@/lib/seoLandingPages";
import { htmlLang, siteLocales, ui, withLocale, type SeoEquivalent, type SiteLocale } from "@/lib/i18n";

const BASE = "https://www.zenecohomes.com";

type Props = {
  page: SeoLandingPage;
  locale: SiteLocale;
  /** Ekvivalens-rad for hreflang/språkbytter (uten locale-prefiks). */
  eq?: SeoEquivalent;
  /** Brukes kun når SEO-landingssiden også er en redaksjonell /guide-side. */
  guideMeta?: { author: string; authorHref: string; updated: string };
};

function linkedParagraph(paragraph: string) {
  return paragraph.split(/(\[\[[^\]]+\|\/[^\]]+\]\])/g).map((part, index) => {
    const match = /^\[\[([^|]+)\|(\/[^\]]+)\]\]$/.exec(part);
    return match ? (
      <Link
        key={index}
        href={match[2]}
        style={{
          color: "var(--ze-sea)",
          textDecoration: "underline",
          textDecorationColor: "rgba(8, 74, 78, 0.25)",
          textUnderlineOffset: 3,
        }}
      >
        {match[1]}
      </Link>
    ) : part;
  });
}

export function SeoLandingView({ page, locale, eq, guideMeta }: Props) {
  const t = ui[locale];
  const selfUrl = `${BASE}${withLocale(locale, `/${page.slug}`)}`;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: htmlLang[locale],
    mainEntity: page.faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t.home, item: `${BASE}${withLocale(locale, "/")}` },
      ...(locale === "no" && page.slug.startsWith("guide/")
        ? [{ "@type": "ListItem", position: 2, name: "Guide", item: `${BASE}/guide` }]
        : []),
      { "@type": "ListItem", position: locale === "no" && page.slug.startsWith("guide/") ? 3 : 2, name: page.title, item: selfUrl },
    ],
  };

  const languageLinks = eq
    ? siteLocales
        .filter((l) => eq[l])
        .map((l) => ({ locale: l, href: withLocale(l, `/${eq[l]}`), current: l === locale }))
    : undefined;

  return (
    <main lang={htmlLang[locale]} className={locale === "no" ? (page.slug === "guide/nybygg-i-spania" ? "editorial-typography" : "landing-typography") : undefined}>
      <SiteHeader locale={locale} languageLinks={languageLinks} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {guideMeta && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Article",
              headline: page.hero,
              description: page.seoDescription,
              dateModified: guideMeta.updated,
              author: { "@type": "Person", name: guideMeta.author, url: `${BASE}${guideMeta.authorHref}` },
              publisher: { "@type": "Organization", name: "Zen Eco Homes", url: BASE },
              mainEntityOfPage: selfUrl,
            }),
          }}
        />
      )}

      <section className={`page-hero compact-hero image-hero${locale === "no" && page.slug === "guide/nybygg-i-spania" ? " article-hero" : ""}`}>
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.hero}</h1>
        <p>{page.description}</p>
        {guideMeta && (
          <div className="article-hero-meta">
            <Link href={guideMeta.authorHref}>Av {guideMeta.author}</Link>
            <span><CalendarDays size={16} /> Sist oppdatert {new Intl.DateTimeFormat("nb-NO").format(new Date(guideMeta.updated))}</span>
          </div>
        )}
        {page.showHeroActions !== false && (
          <div className="hero-actions">
            <Link className="contact-button" href={page.primaryCta.href}>
              {page.primaryCta.label} <ArrowRight size={18} />
            </Link>
            {page.secondaryCta && (
              <Link className="text-button light" href={page.secondaryCta.href}>
                {page.secondaryCta.label}
              </Link>
            )}
          </div>
        )}
      </section>

      <section className="section">
        <div className="seo-landing-layout">
          <article
            className="seo-landing-article"
            style={{
              background: "white",
              border: "1px solid var(--line)",
              padding: "clamp(26px, 5vw, 54px)",
              boxShadow: "0 10px 32px rgba(22, 34, 43, 0.06)",
            }}
          >
            {page.sections.map((section) => (
              <section key={section.heading} style={{ marginBottom: 42 }}>
                <h2
                  style={{
                    color: "var(--dark)",
                    fontFamily: "var(--display)",
                    fontSize: "clamp(1.9rem, 3vw, 2.8rem)",
                    lineHeight: 1.12,
                    margin: "0 0 16px",
                  }}
                >
                  {section.heading}
                </h2>
                {section.body.map((paragraph) => (
                  <p key={paragraph} style={{ color: "var(--muted)", fontSize: "1.08rem", lineHeight: 1.9 }}>
                    {linkedParagraph(paragraph)}
                  </p>
                ))}
                {section.bullets && (
                  <ul style={{ display: "grid", gap: 10, paddingLeft: 20, color: "var(--text)", lineHeight: 1.75 }}>
                    {section.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                )}
                {section.afterBullets?.map((paragraph) => (
                  <p key={paragraph} style={{ color: "var(--muted)", fontSize: "1.08rem", lineHeight: 1.9 }}>
                    {linkedParagraph(paragraph)}
                  </p>
                ))}
              </section>
            ))}

            <section style={{ marginTop: 20 }}>
              <p className="eyebrow">{t.faqEyebrow}</p>
              <h2 style={{ color: "var(--dark)", fontFamily: "var(--display)", marginTop: 0 }}>
                {t.faqHeading}
              </h2>
              <div style={{ display: "grid", gap: 14 }}>
                {page.faq.map((item) => (
                  <details key={item.question} style={{ border: "1px solid var(--line)", padding: 18, background: "#fbfbf7" }}>
                    <summary style={{ cursor: "pointer", color: "var(--dark)", fontWeight: 900 }}>{item.question}</summary>
                    <p style={{ color: "var(--muted)", lineHeight: 1.75 }}>{linkedParagraph(item.answer)}</p>
                  </details>
                ))}
              </div>
            </section>
          </article>

          <aside className="feature-panel seo-landing-advisor" style={{ position: "sticky", top: 110 }}>
            <div style={{ display: "block" }}>
              <p className="eyebrow">{t.nextStep}</p>
              {page.advisorHeadingLevel === "h2" ? (
                <h2 style={{ margin: "0 0 12px", color: "var(--dark)", fontSize: "1.65rem" }}>{t.advisorHeading}</h2>
              ) : (
                <h3 style={{ margin: "0 0 12px", color: "var(--dark)", fontSize: "1.45rem" }}>{t.advisorHeading}</h3>
              )}
              <p style={{ color: "var(--muted)", lineHeight: 1.7 }}>{t.advisorBody}</p>
              <Link className="contact-button" href={t.contactHref} style={{ marginTop: 12 }}>
                {t.contactCta} <ArrowRight size={17} />
              </Link>
            </div>
{page.showRelated !== false && (
              <div style={{ display: "block" }}>
                <strong>{t.relatedHeading}</strong>
                <div style={{ display: "grid", gap: 12, marginTop: 14 }}>
                  {page.related.map((item) => (
                    <Link key={item.href} href={item.href} style={{ color: "var(--gold)", lineHeight: 1.45 }}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>

      <Footer locale={locale} />
    </main>
  );
}
