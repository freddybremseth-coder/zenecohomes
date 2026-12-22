"use client";
import { useState } from "react";
import { Calculator } from "lucide-react";

const euro = (value: number) => new Intl.NumberFormat("nb-NO", {style:"currency",currency:"EUR",maximumFractionDigits:0}).format(value);
const clampAmount = (value: string) => Math.min(10000000,Math.max(0,Number(value)||0));

export function AffordabilityCalculator() {
  const [income,setIncome] = useState("4500");
  const [debt,setDebt] = useState("600");
  const [limit,setLimit] = useState(35);
  const [rate,setRate] = useState(4);
  const [years,setYears] = useState(25);
  const net = clampAmount(income);
  const existing = clampAmount(debt);
  const capacity = Math.max(0,net*limit/100-existing);
  const monthlyRate=rate/1200;
  const loan = monthlyRate === 0 ? capacity*years*12 : capacity*(1-Math.pow(1+monthlyRate,-years*12))/monthlyRate;
  const existingPercent=net>0?Math.min(100,existing/net*100):0;
  const newPercent=net>0?Math.min(100-existingPercent,capacity/net*100):0;
  return <div className="mortgage-calc affordability-calc">
    <p className="eyebrow"><Calculator size={16}/> Betalingsevnekalkulator</p>
    <label>Netto månedsinntekt (€)<input type="number" min={0} max={10000000} step={50} value={income} onChange={e=>setIncome(e.target.value===""?"":String(clampAmount(e.target.value)))} /></label>
    <label>Eksisterende gjeldsbetalinger per måned (€)<input type="number" min={0} max={10000000} step={50} value={debt} onChange={e=>setDebt(e.target.value===""?"":String(clampAmount(e.target.value)))} /></label>
    <label>Maksimal gjeldsbelastning i eksempelet: <strong>{limit}%</strong><input type="range" min={20} max={40} step={5} value={limit} onChange={e=>setLimit(Number(e.target.value))}/></label>
    <label>Nominell rente: <strong>{rate.toLocaleString("nb-NO")}%</strong><input type="range" min={1} max={8} step={0.25} value={rate} onChange={e=>setRate(Number(e.target.value))}/></label>
    <label>Nedbetalingstid: <strong>{years} år</strong><input type="range" min={10} max={30} step={5} value={years} onChange={e=>setYears(Number(e.target.value))}/></label>
    <div className="mortgage-result" aria-live="polite"><div><span>Teoretisk rom for nytt terminbeløp per måned</span><strong>{euro(capacity)}</strong></div><div><span>Teoretisk lånebeløp (annuitetslån)</span><strong>{euro(loan)}</strong></div></div>
    {net>0 && <><div className="affordability-bar" aria-hidden="true"><span style={{width:existingPercent+"%",background:"#9cb5ac"}}/><span style={{width:newPercent+"%",background:"#084a4e"}}/><span style={{flex:1,background:"#dce7e1"}}/></div><div className="affordability-legend"><span>Eksisterende gjeld: {euro(existing)}</span><span>Ny lånebetaling: {euro(capacity)}</span><span>Resterende inntekt: {euro(Math.max(0,net-existing-capacity))}</span></div></>}
    {existing>net*limit/100 && <p>Eksisterende gjeldsbetalinger overstiger valgt grense. Beregningen gir derfor ikke rom for et nytt lån.</p>}
    <p className="mortgage-note">Forenklet beregning. Tar ikke hensyn til bankens belåningsgrense, levekostnader, valutarisiko, alder eller øvrige kredittkrav. Resultatet er ikke et lånetilsagn.</p>
  </div>;
}
