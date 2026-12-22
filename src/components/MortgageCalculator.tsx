"use client";

import { useMemo, useState } from "react";
import { Calculator } from "lucide-react";
import type { Locale } from "@/lib/i18n";

const T: Record<Locale, Record<string, string>> = {
  no: {
    title: "Boliglånskalkulator",
    price: "Kjøpesum",
    deposit: "Egenkapital",
    rate: "Rente",
    term: "Løpetid",
    years: "år",
    monthly: "Ca. per måned",
    loan: "Lånebeløp",
    total: "Totalt tilbakebetalt",
    note: "Veiledende. Spanske banker gir ofte 60–70 % lån til ikke-residenter. Faktiske vilkår avhenger av bank og profil.",
  },
  de: {
    title: "Hypothekenrechner",
    price: "Kaufpreis",
    deposit: "Eigenkapital",
    rate: "Zins",
    term: "Laufzeit",
    years: "Jahre",
    monthly: "Ca. pro Monat",
    loan: "Darlehen",
    total: "Gesamt zurückgezahlt",
    note: "Richtwert. Spanische Banken vergeben Nicht-Residenten oft 60–70 % Finanzierung. Die tatsächlichen Konditionen hängen von Bank und Profil ab.",
  },
  en: {
    title: "Mortgage calculator",
    price: "Purchase price",
    deposit: "Deposit",
    rate: "Rate",
    term: "Term",
    years: "years",
    monthly: "Approx. per month",
    loan: "Loan amount",
    total: "Total repaid",
    note: "Indicative. Spanish banks often lend 60–70 % to non-residents. Actual terms depend on bank and profile.",
  },
};

function fmt(n: number, locale: Locale) {
  return `€${Math.round(n).toLocaleString(locale === "de" ? "de-DE" : locale === "en" ? "en-GB" : "nb-NO")}`;
}

export function MortgageCalculator({ price, locale = "no", editablePrice = false, showPurchaseCosts = false }: { price?: number; locale?: Locale; editablePrice?: boolean; showPurchaseCosts?: boolean }) {
  const t = T[locale];
  const [customPrice, setCustomPrice] = useState(price && price > 0 ? price : 400000);
  const base = editablePrice ? customPrice : (price && price > 0 ? price : 400000);
  const [depositPct, setDepositPct] = useState(30);
  const [rate, setRate] = useState(showPurchaseCosts ? 4 : 3.5);
  const [costPct, setCostPct] = useState(12);
  const [term, setTerm] = useState(25);

  const { loan, monthly, total } = useMemo(() => {
    const loanAmt = Math.max(0, base * (1 - depositPct / 100));
    const r = rate / 100 / 12;
    const n = term * 12;
    const m = r > 0 ? (loanAmt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loanAmt / n;
    return { loan: loanAmt, monthly: m, total: m * n };
  }, [base, depositPct, rate, term]);

  return (
    <div className="mortgage-calc">
      <p className="eyebrow">
        <Calculator size={16} /> {t.title}
      </p>
      <div className="mortgage-row">
        <span>{t.price}</span>
        {editablePrice ? <label style={{ display: "flex", alignItems: "center", gap: 6 }}>€ <input aria-label={t.price} type="number" min={0} max={100000000} step={1000} value={customPrice || ""} onChange={(e) => setCustomPrice(Math.min(100000000, Math.max(0, Number(e.target.value) || 0)))} style={{ width: "min(140px, 100%)", font: "inherit", padding: "8px" }} /></label> : <strong>{fmt(base, locale)}</strong>}
      </div>
      <label>
        {t.deposit}: <strong>{depositPct}%</strong> ({fmt((base * depositPct) / 100, locale)})
        <input type="range" min={10} max={80} step={5} value={depositPct} onChange={(e) => setDepositPct(Number(e.target.value))} />
      </label>
      <label>
        {t.rate}: <strong>{rate.toFixed(1)}%</strong>
        <input type="range" min={1} max={7} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
      </label>
      <label>
        {t.term}: <strong>{term} {t.years}</strong>
        <input type="range" min={5} max={35} step={1} value={term} onChange={(e) => setTerm(Number(e.target.value))} />
      </label>
      {showPurchaseCosts && <label>Anslåtte kjøpsomkostninger: <strong>{costPct}%</strong> ({fmt(base * costPct / 100, locale)})<input type="range" min={0} max={20} step={0.5} value={costPct} onChange={e => setCostPct(Number(e.target.value))}/></label>}
      <div className="mortgage-result">
        <div>
          <span>{t.monthly}</span>
          <strong>{fmt(monthly, locale)}</strong>
        </div>
        <div className="mortgage-sub">
          <span>
            {t.loan}: {fmt(loan, locale)}
          </span>
          <span>
            {t.total}: {fmt(total, locale)}
          </span>
        </div>
      </div>
      {showPurchaseCosts && <div className="mortgage-row"><span>Kapitalbehov utover boliglånet (inkl. anslåtte kjøpsomkostninger)</span><strong>{fmt(base - loan + base * costPct / 100, locale)}</strong></div>}
      <p className="mortgage-note">{showPurchaseCosts ? "Illustrativ beregning, ikke et lånetilbud. Faktisk belåningsgrad og omkostninger varierer." : t.note}</p>
    </div>
  );
}
