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

export function MortgageCalculator({ price, locale = "no", editablePrice = false, showPurchaseCosts = false, editableEquity = false }: { price?: number; locale?: Locale; editablePrice?: boolean; showPurchaseCosts?: boolean; editableEquity?: boolean }) {
  const t = T[locale];
  const [customPrice, setCustomPrice] = useState(price && price > 0 ? price : 400000);
  const [priceInput, setPriceInput] = useState(String(price && price > 0 ? price : 400000));
  const base = editablePrice ? (editableEquity ? Math.min(100000000, Math.max(0, Number(priceInput) || 0)) : customPrice) : (price && price > 0 ? price : 400000);
  const [depositPct, setDepositPct] = useState(30);
  const [equityInput, setEquityInput] = useState(String(Math.round((price && price > 0 ? price : 400000) * 0.3)));
  const equity = editableEquity ? Math.min(base, Math.max(0, Number(equityInput) || 0)) : base * depositPct / 100;
  const ltv = base > 0 ? (base - equity) / base * 100 : 0;
  const equityInvalid = editableEquity && Number(equityInput) > base;
  const [rate, setRate] = useState(showPurchaseCosts || editableEquity ? 4 : 3.5);
  const [costPct, setCostPct] = useState(12);
  const [term, setTerm] = useState(25);

  const { loan, monthly, total } = useMemo(() => {
    const loanAmt = Math.max(0, base - equity);
    const r = rate / 100 / 12;
    const n = term * 12;
    const m = r > 0 ? (loanAmt * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : loanAmt / n;
    return { loan: loanAmt, monthly: m, total: m * n };
  }, [base, equity, rate, term]);

  return (
    <div className="mortgage-calc">
      <p className="eyebrow">
        <Calculator size={16} /> {t.title}
      </p>
      <div className="mortgage-row">
        <span>{t.price}</span>
        {editablePrice ? <label style={{ display: "flex", alignItems: "center", gap: 6 }}>€ <input aria-label={t.price} type="number" min={0} max={100000000} step={editableEquity ? 1 : 1000} value={editableEquity ? priceInput : (customPrice || "")} onChange={(e) => { if (editableEquity) setPriceInput(e.target.value === "" ? "" : String(Math.min(100000000, Math.max(0, Number(e.target.value) || 0)))); else setCustomPrice(Math.min(100000000, Math.max(0, Number(e.target.value) || 0))); }} style={{ width: "min(140px, 100%)", font: "inherit", padding: "8px" }} /></label> : <strong>{fmt(base, locale)}</strong>}
      </div>
      {editableEquity ? <>
        <div className="mortgage-row"><span>Egenkapital (€)</span><input aria-label="Egenkapital i euro" type="number" min={0} max={base} step={1} value={equityInput} aria-invalid={equityInvalid} onChange={e => setEquityInput(e.target.value === "" ? "" : String(Math.min(100000000, Math.max(0, Number(e.target.value) || 0))))} onBlur={() => { if (equityInvalid) setEquityInput(String(equity)); }} style={{width:"min(140px, 100%)",font:"inherit",padding:"8px"}} /></div>
        {equityInvalid && <p role="status" className="mortgage-note">Egenkapitalen kan ikke overstige kjøpesummen. Beregningen bruker maksimalt kjøpesummen.</p>}
        <label>Belåningsgrad: <strong>{ltv.toLocaleString("nb-NO",{maximumFractionDigits:1})}%</strong><input type="range" min={0} max={100} step={1} value={Math.round(ltv)} disabled={base===0} onChange={e=>setEquityInput(String(Math.round(base*(100-Number(e.target.value))/100)))} /></label>
        <p className="mortgage-note">Spanske banker tilbyr vanligvis 50–70 % finansiering til ikke-residenter. Høyere belåningsgrad her er kun et regneeksempel.</p>
      </> : <label>
        {t.deposit}: <strong>{depositPct}%</strong> ({fmt((base * depositPct) / 100, locale)})
        <input type="range" min={10} max={80} step={5} value={depositPct} onChange={(e) => setDepositPct(Number(e.target.value))} />
      </label>}
      <label>
        {editableEquity ? "Nominell rente" : t.rate}: <strong>{rate.toFixed(1)}%</strong>
        <input type="range" min={1} max={editableEquity ? 8 : 7} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
      </label>
      <label>
        {t.term}: <strong>{term} {t.years}</strong>
        <input type="range" min={5} max={35} step={1} value={term} onChange={(e) => setTerm(Number(e.target.value))} />
      </label>
      {showPurchaseCosts && <label>Anslåtte kjøpsomkostninger: <strong>{costPct}%</strong> ({fmt(base * costPct / 100, locale)})<input type="range" min={0} max={20} step={0.5} value={costPct} onChange={e => setCostPct(Number(e.target.value))}/></label>}
      <div className="mortgage-result">
        <div>
          <span>{editableEquity ? "Månedlige renter og avdrag" : t.monthly}</span>
          <strong>{fmt(monthly, locale)}</strong>
        </div>
        {!editableEquity && <div className="mortgage-sub">
          <span>
            {t.loan}: {fmt(loan, locale)}
          </span>
          <span>
            {t.total}: {fmt(total, locale)}
          </span>
        </div>}
      </div>
      {editableEquity && <><div className="affordability-bar" aria-hidden="true"><span style={{width:ltv+"%",background:"#084a4e"}}/><span style={{flex:1,background:"#b6cec3"}}/></div><div className="mortgage-row"><span>Lånebeløp</span><strong>{fmt(loan,locale)}</strong></div><div className="mortgage-row"><span>Egenkapital</span><strong>{fmt(equity,locale)}</strong></div><div className="mortgage-row"><span>Samlede rentekostnader</span><strong>{fmt(Math.max(0,total-loan),locale)}</strong></div><div className="mortgage-row"><span>Totalt tilbakebetalt</span><strong>{fmt(total,locale)}</strong></div></>}
      {showPurchaseCosts && <div className="mortgage-row"><span>Kapitalbehov utover boliglånet (inkl. anslåtte kjøpsomkostninger)</span><strong>{fmt(base - loan + base * costPct / 100, locale)}</strong></div>}
      <p className="mortgage-note">{showPurchaseCosts ? "Illustrativ beregning, ikke et lånetilbud. Faktisk belåningsgrad og omkostninger varierer." : t.note}</p>
    </div>
  );
}
