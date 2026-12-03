import type { Metadata } from "next";
import { Fraunces, Inter, Playfair_Display } from "next/font/google";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { LazyZenecoChatbot } from "@/components/LazyZenecoChatbot";
import { SearchDiscoveryTracker } from "@/components/SearchDiscoveryTracker";
import "leaflet/dist/leaflet.css";
import "./globals.css";
import "./accessibility.css";
import "./quality.css";
import "./design-system.css";
import "./signature.css";
import "./premium.css";
import "./mobile-2027.css";
import "./inland-2027.css";
import "./inland-town-2027.css";
import "./assessment-2027.css";
import "./gallery-2027.css";
import "./chatbot-2027.css";
import "./areas-2027.css";
import "./mobile-critical.css";
import "./area-map-2027.css";
import "./corporate-2027.css";
import "./prod-layout-fixes.css";
import "./homepage-v1.css";
import "./properties-v2.css";
import "./advisor-portraits.css";
import "./areas-regions-v2.css";
import "./contrast-standards.css";
import "./area-reading-mobile.css";
import "./area-facts.css";
import "./cookie-consent.css";
import "./sitewide-contrast.css";

const zenecoSans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const zenecoPlayfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const zenecoDisplay = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.zenecohomes.com"),
  title: "Zen Eco Homes | Moderne nybygg i Spania",
  description:
    "Norsk eiendomsrådgivning for moderne nybygg, villaer, leiligheter og tomter på Costa Blanca, Costa Blanca Sør, Costa Cálida og utvalgte innlandsområder.",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/assets/zeneco-mark.svg?v=20260926-3", type: "image/svg+xml" }],
    shortcut: "/assets/zeneco-mark.svg?v=20260926-3",
    apple: "/assets/zeneco-mark.svg?v=20260926-3",
  },
  openGraph: {
    title: "Zen Eco Homes | Moderne nybygg i Spania",
    description:
      "Finn og sammenlign moderne nybygg på Costa Blanca og Costa Cálida med områdeguider, kjøperfokus og en strukturert kjøpsreise.",
    url: "https://www.zenecohomes.com",
    siteName: "Zen Eco Homes",
    locale: "nb_NO",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://www.zenecohomes.com/#website",
        url: "https://www.zenecohomes.com",
        name: "Zen Eco Homes",
        inLanguage: "no",
        potentialAction: {
          "@type": "SearchAction",
          target: "https://www.zenecohomes.com/eiendommer?q={search_term_string}",
          "query-input": "required name=search_term_string",
        },
      },
      {
        "@type": ["Organization", "RealEstateAgent", "LocalBusiness"],
        "@id": "https://www.zenecohomes.com/#organization",
        name: "Zen Eco Homes",
        url: "https://www.zenecohomes.com",
        image: "https://www.zenecohomes.com/assets/zeneco-mark.svg",
        priceRange: "$$",
        description:
          "Eiendomsrådgivning for moderne nybygg, villaer, leiligheter, tomter og eiendomsprosjekter i Spania, med særlig fokus på Costa Blanca og Costa Cálida.",
        telephone: "+4796009965",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Benidorm",
          addressRegion: "Alicante / Costa Blanca",
          addressCountry: "ES",
        },
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: "+4796009965",
            contactType: "sales",
            areaServed: ["NO", "ES"],
            availableLanguage: ["Norwegian", "English", "Spanish"],
          },
          {
            "@type": "ContactPoint",
            telephone: "+34624297325",
            contactType: "sales",
            areaServed: ["ES", "NO"],
            availableLanguage: ["Spanish", "English", "Norwegian"],
          },
        ],
        areaServed: ["Benidorm", "Biar", "Costa Blanca", "Costa Blanca Nord", "Costa Blanca Sør", "Costa Cálida", "Alicante", "Spania"],
        knowsAbout: [
          "Boligkjøp i Spania",
          "Moderne nybygg i Spania",
          "Costa Blanca",
          "Costa Blanca Nord",
          "Tomtekjøp i Spania",
          "Kjøpsprosess i Spania",
          "Eiendomsrådgivning for nordmenn",
        ],
        founder: {
          "@type": "Person",
          "@id": "https://www.freddybremseth.com/#person",
          name: "Freddy Bremseth",
          url: "https://www.freddybremseth.com/",
          knowsAbout: ["Eiendom i Spania", "Rådgivning", "Salg", "Digitale systemer"],
        },
      },
    ],
  };

  return (
    <html lang="nb" className={`${zenecoSans.variable} ${zenecoDisplay.variable} ${zenecoPlayfair.variable}`}>
      <head>
        {/* Safe client-side language correction; shared root must remain static for cached property routes. */}
        <script dangerouslySetInnerHTML={{ __html: `var s=location.pathname.split('/')[1];document.documentElement.lang=s==='de'?'de':s==='en'?'en':s==='es'?'es':'nb';` }} />
        {/* Consent Mode v2 defaults must run synchronously before any Google tag. */}
        <script
          id="zeneco-google-consent-default"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('consent', 'default', {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied'
});`,
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        {children}
        <LazyZenecoChatbot />
        <SearchDiscoveryTracker />
        <CookieConsentBanner />
      </body>
    </html>
  );
}
