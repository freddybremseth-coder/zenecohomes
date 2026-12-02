"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CorporateLeadForm } from "@/components/CorporateLeadForm";

type CalculatorStep = "inputs" | "results" | "form";

const eur = new Intl.NumberFormat("nb-NO", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const n = (value: number) => (Number.isFinite(value) ? Math.max(0, value) : 0);

export function CorporateBoardCalculator() {
  const [price, P] = useState(450000);
  const [purchasePct, PC] = useState(12);
  const [owners, O] = useState(1);
  const [share, S] = useState(100);
  const [equity, E] = useState(40);
  const [interest, I] = useState(4);
  const [years, Y] = useState(20);
  const [holding, H] = useState(10);
  const [operations, D] = useState(9000);
  const [weeks, W] = useState(30);
  const [appreciation, A] = useState(2);
  const [trips, T] = useState(4);
  const [people, PE] = useState(6);
  const [nights, N] = useState(3);
  const [hotel, HT] = useState(150);
  const [sellingCosts, SC] = useState(3);
  const [step, setStep] = useState<CalculatorStep>("inputs");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef<CalculatorStep>("inputs");

  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("request") === "1") setStep("form");
  }, []);

  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus();
      headingRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
      previousStep.current = step;
    }
  }, [step]);

  const calc = useMemo(() => {
    const total = price * (1 + purchasePct / 100);
    const fraction = owners === 1 ? 1 : share / 100;
    const invested = total * fraction;
    const down = invested * equity / 100;
    const loan = invested - down;
    const rate = interest / 1200;
    const months = Math.max(1, years * 12);
    const payment = rate === 0 ? loan / months : loan * rate / (1 - Math.pow(1 + rate, -months));
    const after = Math.min(months, holding * 12);
    const balance = rate === 0
      ? loan - payment * after
      : loan * Math.pow(1 + rate, after) - payment * (Math.pow(1 + rate, after) - 1) / rate;
    const finalValue = price * Math.pow(1 + appreciation / 100, holding) * fraction;
    const proceeds = finalValue * (1 - sellingCosts / 100) - Math.max(0, balance);
    const cashflow = operations * fraction + payment * 12;
    const hotelAlt = trips * people * nights * hotel;
    return {
      total,
      invested,
      down,
      loan,
      payment,
      cashflow,
      perWeek: weeks ? cashflow / weeks : null,
      hotelAlt,
      finalValue,
      proceeds,
    };
  }, [
    price, purchasePct, owners, share, equity, interest, years, holding,
    operations, weeks, appreciation, trips, people, nights, hotel, sellingCosts,
  ]);

  function field(
    label: string,
    value: number,
    setter: (value: number) => void,
    max = 1e9,
    step = 1,
  ) {
    return (
      <label>
        <span>{label}</span>
        <div className="corporate-number-field">
          <input
            aria-label={label}
            type="number"
            min="0"
            max={max}
            step={step}
            value={value}
            onChange={(event) => setter(Math.min(max, n(Number(event.target.value))))}
          />
        </div>
      </label>
    );
  }

  function report() {
    const detail = {
      propertyPrice: price,
      totalBudget: calc.total,
      users: people,
      employeeWeeks: weeks,
      annualOperating: operations * (owners === 1 ? 1 : share / 100),
      acquisitionPct: purchasePct,
      acquisitionCost: calc.total - price,
      capitalPct: interest,
      holdingYears: holding,
      valuePct: appreciation,
      annualCostBeforeValue: calc.cashflow,
      employeeCostPerWeek: calc.perWeek,
      hotelAlternativeAnnual: calc.hotelAlt,
      estimatedFutureValue: calc.finalValue,
      ownershipCount: owners,
      ownershipShare: owners === 1 ? 100 : share,
      loan: calc.loan,
      equityAmount: calc.down,
      annualLoanPayment: calc.payment * 12,
      saleProceedsScenario: calc.proceeds,
      assumptions:
        "Styrescenario: lånebetaling inkluderer renter og avdrag, ikke alternativ kapitalkostnad. Driftskostnader og boligverdi fordeles etter eierandel. Fremtidig verdi er usikker. Skatt, valutakurs og salgsskatt ikke beregnet; kontantstrøm er forenklet.",
      generatedAt: new Date().toISOString(),
    };

    try {
      sessionStorage.setItem("zeneco-corporate-calculator", JSON.stringify(detail));
    } catch {
      // The form can still be completed if session storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent("zeneco:corporate-calculator", { detail }));
    setStep("form");
  }

  const resultItems = [
    { label: "Deres samlede investering", value: eur.format(calc.invested), detail: "Inkludert fordelte kjøpskostnader", primary: true },
    { label: "Deres egenkapital / lånebeløp", value: eur.format(calc.down) + " / " + eur.format(calc.loan) },
    { label: "Estimert månedlig lånebetaling", value: eur.format(calc.payment), detail: "Renter og avdrag etter annuitetsmodell" },
    { label: "Årlig kontantutbetaling til drift og lån", value: eur.format(calc.cashflow) },
    { label: "Kontantutbetaling per bruksuke", value: calc.perWeek == null ? "–" : eur.format(calc.perWeek) },
    { label: "Alternativ hotellkostnad per år", value: eur.format(calc.hotelAlt), detail: "Kun de spesifiserte bedriftsoppholdene, ikke ferieuker for ansatte." },
    { label: "Deres scenarioverdi ved salg", value: eur.format(calc.finalValue) },
    { label: "Scenario: netto salg etter kostnader og restlån", value: eur.format(calc.proceeds) },
  ];

  const resultCards = (
    <div className="corporate-calculator-results" aria-live="polite">
      {resultItems.map((item) => (
        <article key={item.label} className={item.primary ? "corporate-result-primary" : undefined}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
          {item.detail && <small>{item.detail}</small>}
        </article>
      ))}
    </div>
  );

  return (
    <section className="article-section" id="styrekalkulator">
      {step === "form" ? (
        <>
          <button
            type="button"
            className="corporate-calculator-toggle"
            onClick={() => setStep("results")}
          >
            <ArrowLeft size={17} /> Tilbake til resultatene
          </button>
          <p className="eyebrow">Neste steg</p>
          <h2 ref={headingRef} tabIndex={-1}>Få en utvidet økonomisk oversikt på e-post</h2>
          <p>
            Fyll ut kontaktinformasjonen, så sender vi dere et beslutningsnotat basert på
            forutsetningene og beregningene fra kalkulatoren.
          </p>
          <div className="corporate-form-results-summary">
            <div className="corporate-form-results-summary-heading">
              <strong>Oppsummering av beregningen</strong>
              <button type="button" onClick={() => setStep("inputs")}>Endre tallene</button>
            </div>
            {resultCards}
          </div>
          <CorporateLeadForm />
        </>
      ) : step === "results" ? (
        <>
          <button
            type="button"
            className="corporate-calculator-toggle"
            onClick={() => setStep("inputs")}
          >
            <ArrowLeft size={17} /> Tilbake til tallene
          </button>
          <p className="eyebrow">Beslutningsverktøy · Resultat</p>
          <h2 ref={headingRef} tabIndex={-1}>Deres beregnede scenario</h2>
          <p>Resultatene bygger på tallene dere har lagt inn. Gå tilbake for å justere forutsetningene – beregningen oppdateres automatisk.</p>
          <div className="corporate-calculator">
            {resultCards}
            <p className="corporate-calculator-note">
              Kontantutbetalinger er ikke lik regnskapsmessige kostnader. Hotellalternativet er ikke en garantert
              besparelse. Verdiutvikling er scenario, ikke prognose. Skatt, valuta, inflasjon, ekstra vedlikehold
              og salgsbeskatning krever egen analyse.
            </p>
            <button type="button" className="corporate-calculator-cta" onClick={report}>
              Få beslutningsnotat tilsendt <ArrowRight size={17} />
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="eyebrow">Beslutningsverktøy</p>
          <h2 ref={headingRef} tabIndex={-1}>Utvidet kalkulator for styret</h2>
          <p>Test finansiering, delt eierskap, drift, bruk, hotellalternativ og mulig verdiutvikling. Alle tall er justerbare og veiledende.</p>
          <div className="corporate-calculator">
            <details className="corporate-calculator-group" open>
              <summary>Investering og eierskap</summary>
              <div className="corporate-calculator-inputs">
                {field("Kjøpesum (€)", price, P)}
                {field("Kjøpskostnader (%)", purchasePct, PC, 30, 0.5)}
                {field("Antall eiervirksomheter", owners, (value) => {
                  O(Math.max(1, Math.round(value)));
                  if (value <= 1) S(100);
                  else S(Math.min(share, 100));
                }, 20)}
                {owners > 1 && field("Deres eierandel (%)", share, S, 100, 1)}
              </div>
              <small className="corporate-calculator-group-note">Eierandelen brukes på investering, driftskostnader og salgsverdi. Antall medeiere bestemmer ikke automatisk eierandelen.</small>
            </details>

            <details className="corporate-calculator-group">
              <summary>Finansiering og drift</summary>
              <div className="corporate-calculator-inputs">
                {field("Egenkapital (%)", equity, E, 100)}
                {field("Lånerente (%)", interest, I, 25, 0.25)}
                {field("Nedbetalingstid (år)", years, (value) => Y(Math.max(1, value)), 40)}
                {field("Eiertid (år)", holding, (value) => H(Math.max(1, value)), 30)}
                {field("Årlig drift for hele boligen (€)", operations, D)}
                {field("Deres disponible bruksuker", weeks, W, 52)}
              </div>
            </details>

            <details className="corporate-calculator-group">
              <summary>Alternativ overnatting og salgsscenario</summary>
              <div className="corporate-calculator-inputs">
                {field("Bedriftsopphold per år", trips, T)}
                {field("Personer per bedriftsopphold", people, PE)}
                {field("Netter per opphold", nights, N)}
                {field("Hotellpris per person/natt (€)", hotel, HT)}
                {field("Årlig verdiendring (%)", appreciation, A, 15, 0.5)}
                {field("Salgskostnader (%)", sellingCosts, SC, 20, 0.5)}
              </div>
            </details>

            <button type="button" className="corporate-calculator-cta" onClick={() => setStep("results")}>
              Se resultatene <ArrowRight size={17} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
