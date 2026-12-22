"use client";
import { useState } from "react";
import { Calculator } from "lucide-react";

const euro = (value: number) => new Intl.NumberFormat("nb-NO", {style:"currency",currency:"EUR",maximumFractionDigits:0}).format(value);
const clampAmount = (value: string) => Math.min(10000000,Math.max(0,Number(value)||0));

export function AffordabilityCalculator() {
  const [income,setIncome] = useState("4500");
  const [debt,setDebt] = useState("600");
  const [rate,setRate] = useState(4);
  const [years,setYears] = useState(25);
  const net = clampAmount(income);
  const existing = clampAmount(debt);
  const low = Math.max(0,net*0.30-existing);
  const high = Math.max(0,net*0.40-existing);
  const monthlyRate = rate/1200;
  const factor = monthlyRate === 0 ? years*12 : (1-Math.pow(1+monthlyRate,-years*12))/monthlyRate;
  return <div className="mortgage-calc affordability-calc">
    <p className="eyebrow"><Calculator size={16}/> Hvor mye kan du låne i en spansk bank?</p>
    <label>Månedlig inntekt etter skatt (€)<input type="number" min={0} max={10000000} step={1} value={income} onChange={e=>setIncome(e.target.value===""?"":String(clampAmount(e.target.value)))} /></label>
    <label>Månedlige utgifter til eksisterende lån (€)<input type="number" min={0} max={10000000} step={1} value={debt} onChange={e=>setDebt(e.target.value===""?"":String(clampAmount(e.target.value)))} /></label>
    <p className="mortgage-note">Eksempelvis boliglån, billån og studielån.</p>
    <label>Nominell rente: <strong>{rate.toLocaleString("nb-NO")}%</strong><input type="range" min={1} max={8} step={0.1} value={rate} onChange={e=>setRate(Number(e.target.value))}/></label>
    <label>Nedbetalingstid: <strong>{years} år</strong><input type="range" min={5} max={30} step={1} value={years} onChange={e=>setYears(Number(e.target.value))}/></label>
    <div className="mortgage-result" aria-live="polite"><div><span>Illustrativt lånebeløp</span><strong>{euro(low*factor)} – {euro(high*factor)}</strong></div></div>
    <div className="mortgage-row"><span>Samlet gjeldsbelastning i eksemplene</span><strong>30–40 %</strong></div>
    <div className="mortgage-row"><span>Rom for nye månedlige lånebetalinger</span><strong>{euro(low)} – {euro(high)}</strong></div>
    <p className="mortgage-note">Beregningen viser to hypotetiske scenarioer med samlet gjeldsbelastning på 30 og 40 prosent av nettoinntekten. Banken vurderer også egenkapital, takst, levekostnader, valutarisiko og andre kredittkrav. Resultatet er ikke et lånetilsagn.</p>
  </div>;
}
