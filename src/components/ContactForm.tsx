"use client";

import { submitProtectedContact } from "@/lib/contact-turnstile-client";

import { trackConfirmedFormSubmission } from "@/lib/form-conversion";

import { useRef, useState } from "react";
import { Send } from "lucide-react";
import type { Locale } from "@/lib/i18n";

type ContactFormProps = {
  source?: string;
  propertyRef?: string;
  propertyTitle?: string;
  requestType?: string;
  /** GA4 reporting category; CRM requestType remains independent. */
  formType?: string;
  locale?: Locale;
  /** "full" = to steg. "compact" = kort ett-trinn. "simple" = lav terskel for booking/infomøte. */
  variant?: "full" | "compact" | "simple";
};

type Strings = {
  name: string;
  namePh: string;
  phone: string;
  email: string;
  emailPh: string;
  area: string;
  areaOptions: string[];
  budget: string;
  budgetPh: string;
  propertyType: string;
  propertyTypeOptions: string[];
  bedrooms: string;
  timeline: string;
  timelineOptions: string[];
  purchaseGoal: string;
  purchaseGoalOptions: string[];
  financing: string;
  financingOptions: string[];
  spainExp: string;
  spainExpOptions: string[];
  nextStep: string;
  nextStepOptions: string[];
  message: string;
  messagePh: string;
  messagePhProp: (title: string) => string;
  submit: string;
  sending: string;
  success: string;
  error: string;
  next: string;
  back: string;
  sendNow: string;
  step1: string;
  step2: string;
  step1Lead: string;
  step2Lead: string;
};

function ContactSpamTrap() {
  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
    >
      <label>
        Website
        <input name="contact_website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

const T: Record<Locale, Strings> = {
  no: {
    name: "Navn",
    namePh: "Ditt navn",
    phone: "Telefon",
    email: "E-post",
    emailPh: "din@epost.no",
    area: "Område",
    areaOptions: ["Costa Blanca Nord", "Costa Blanca Sør", "Costa Calida", "Åpen for forslag"],
    budget: "Budsjett",
    budgetPh: "f.eks 350 000",
    propertyType: "Boligtype",
    propertyTypeOptions: ["Nybygg", "Villa", "Leilighet", "Rekkehus"],
    bedrooms: "Min. soverom",
    timeline: "Tidslinje",
    timelineOptions: ["Klar nå", "Innen 3 mnd", "6-12 mnd", "Planlegger fremtidig pensjon"],
    purchaseGoal: "Bruk av boligen",
    purchaseGoalOptions: ["Feriebolig", "Pensjon / lengre opphold", "Investering og utleie", "Flytting til Spania", "Tomt og bygging"],
    financing: "Finansiering",
    financingOptions: ["Finansiering klar", "Trenger låneavklaring", "Skal selge bolig først", "Ikke avklart ennå"],
    spainExp: "Spania-erfaring",
    spainExpOptions: ["Har vært i området før", "Har kjøpt i Spania før", "Første gang vi vurderer Spania", "Usikker på område"],
    nextStep: "Ønsket neste steg",
    nextStepOptions: ["Få shortlist", "Digital visning", "Planlegge Spania-tur", "Avklaringssamtale"],
    message: "Hva ser du etter?",
    messagePh: "Fortell kort om ønsker, område, livsstil og behov.",
    messagePhProp: (title) => `Jeg ønsker komplett tilbud/prospekt for ${title}.`,
    submit: "Send forespørsel",
    sending: "Sender...",
    success: "Takk. Vi har mottatt forespørselen din.",
    error: "Noe gikk galt. Prøv igjen eller send e-post direkte.",
    next: "Neste",
    back: "Tilbake",
    sendNow: "Send nå",
    step1: "Steg 1 av 2",
    step2: "Steg 2 av 2",
    step1Lead: "Fortell oss kort hva du ser etter – så tar vi kontakt.",
    step2Lead: "Legg gjerne til noen detaljer, så blir anbefalingene mer treffsikre (valgfritt).",
  },
  de: {
    name: "Name",
    namePh: "Ihr Name",
    phone: "Telefon",
    email: "E-Mail",
    emailPh: "ihre@email.de",
    area: "Region",
    areaOptions: ["Costa Blanca Nord", "Costa Blanca Süd", "Costa Cálida", "Offen für Vorschläge"],
    budget: "Budget",
    budgetPh: "z. B. 350.000",
    propertyType: "Immobilientyp",
    propertyTypeOptions: ["Neubau", "Villa", "Wohnung", "Reihenhaus"],
    bedrooms: "Min. Schlafzimmer",
    timeline: "Zeithorizont",
    timelineOptions: ["Sofort bereit", "Innerhalb 3 Monaten", "6–12 Monate", "Plane für die Zukunft"],
    purchaseGoal: "Nutzung der Immobilie",
    purchaseGoalOptions: ["Ferienimmobilie", "Ruhestand / längerer Aufenthalt", "Kapitalanlage und Vermietung", "Umzug nach Spanien", "Grundstück und Bau"],
    financing: "Finanzierung",
    financingOptions: ["Finanzierung steht", "Finanzierung zu klären", "Verkaufe zuerst eine Immobilie", "Noch offen"],
    spainExp: "Spanien-Erfahrung",
    spainExpOptions: ["War schon in der Region", "Habe schon in Spanien gekauft", "Erwäge Spanien zum ersten Mal", "Region noch unklar"],
    nextStep: "Gewünschter nächster Schritt",
    nextStepOptions: ["Auswahlliste erhalten", "Digitale Besichtigung", "Spanien-Reise planen", "Klärungsgespräch"],
    message: "Wonach suchen Sie?",
    messagePh: "Beschreiben Sie kurz Wünsche, Region, Lebensstil und Bedarf.",
    messagePhProp: (title) => `Ich möchte ein komplettes Angebot/Exposé für ${title}.`,
    submit: "Anfrage senden",
    sending: "Senden...",
    success: "Danke. Wir haben Ihre Anfrage erhalten.",
    error: "Etwas ist schiefgelaufen. Bitte erneut versuchen oder direkt per E-Mail.",
    next: "Weiter",
    back: "Zurück",
    sendNow: "Jetzt senden",
    step1: "Schritt 1 von 2",
    step2: "Schritt 2 von 2",
    step1Lead: "Sagen Sie uns kurz, wonach Sie suchen – wir melden uns.",
    step2Lead: "Fügen Sie gern ein paar Details hinzu, dann werden die Empfehlungen treffsicherer (optional).",
  },
  en: {
    name: "Name",
    namePh: "Your name",
    phone: "Phone",
    email: "Email",
    emailPh: "you@email.com",
    area: "Area",
    areaOptions: ["Costa Blanca North", "Costa Blanca South", "Costa Cálida", "Open to suggestions"],
    budget: "Budget",
    budgetPh: "e.g. 350,000",
    propertyType: "Property type",
    propertyTypeOptions: ["New build", "Villa", "Apartment", "Townhouse"],
    bedrooms: "Min. bedrooms",
    timeline: "Timeline",
    timelineOptions: ["Ready now", "Within 3 months", "6–12 months", "Planning for the future"],
    purchaseGoal: "Use of the property",
    purchaseGoalOptions: ["Holiday home", "Retirement / longer stays", "Investment and rental", "Moving to Spain", "Plot and building"],
    financing: "Financing",
    financingOptions: ["Financing ready", "Need mortgage clarification", "Selling a property first", "Not yet decided"],
    spainExp: "Spain experience",
    spainExpOptions: ["Have visited the area", "Have bought in Spain before", "Considering Spain for the first time", "Unsure about the area"],
    nextStep: "Preferred next step",
    nextStepOptions: ["Get a shortlist", "Virtual viewing", "Plan a trip to Spain", "A clarifying call"],
    message: "What are you looking for?",
    messagePh: "Briefly tell us your wishes, area, lifestyle and needs.",
    messagePhProp: (title) => `I would like a full offer/brochure for ${title}.`,
    submit: "Send enquiry",
    sending: "Sending...",
    success: "Thank you. We have received your enquiry.",
    error: "Something went wrong. Please try again or email us directly.",
    next: "Next",
    back: "Back",
    sendNow: "Send now",
    step1: "Step 1 of 2",
    step2: "Step 2 of 2",
    step1Lead: "Tell us briefly what you're looking for – we'll be in touch.",
    step2Lead: "Feel free to add a few details to sharpen the recommendations (optional).",
  },
};

export function ContactForm({
  source,
  propertyRef,
  propertyTitle,
  requestType = "general",
  formType,
  locale = "no",
  variant = "full",
}: ContactFormProps) {
  const t = T[locale];
  const full = variant === "full";
  const leadSource = source || `zenecohomes-${locale}`;
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [step, setStep] = useState<1 | 2>(1);
  const formRef = useRef<HTMLFormElement>(null);
  const startedAtRef = useRef(Date.now());

  async function submitForm(form: HTMLFormElement) {
    setStatus("sending");
    const data = Object.fromEntries(new FormData(form).entries());
    const params = new URLSearchParams(window.location.search);
    const res = await submitProtectedContact("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        source: leadSource,
        locale,
        property_ref: propertyRef,
        property_title: propertyTitle,
        request_type: requestType,
        page_url: window.location.href,
        utm_source: params.get("utm_source"),
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
        utm_content: params.get("utm_content"),
        form_started_at: startedAtRef.current,
      }),
    });
    const result = await res.json().catch(() => null);
    if (res.ok && result?.accepted === true && result?.submission_id) {
      trackConfirmedFormSubmission(formType || (propertyRef ? "salgsoppgave" : requestType === "infomote" ? "infomote" : requestType === "booking_request" ? "boligprat" : requestType === "general" ? "kontakt" : requestType), result.submission_id);
      setStatus("sent");
      form.reset();
      startedAtRef.current = Date.now();
      setStep(1);
    } else {
      setStatus("error");
    }
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitForm(event.currentTarget);
  }

  function goNext() {
    const form = formRef.current;
    if (!form) return;
    const name = form.elements.namedItem("name") as HTMLInputElement | null;
    const email = form.elements.namedItem("email") as HTMLInputElement | null;
    if (name && !name.reportValidity()) return;
    if (email && !email.reportValidity()) return;
    setStep(2);
  }

  // Enkel bookingvariant: lav terskel for første kontakt. Detaljer kan samles inn senere.
  if (variant === "simple") {
    return (
      <form className="lead-form" ref={formRef} onSubmit={onSubmit}>
        <ContactSpamTrap />
        <div className="form-grid">
          <label>
            {t.name}
            <input name="name" autoComplete="name" required placeholder={t.namePh} />
          </label>
          <label>
            {t.phone}
            <input name="phone" type="tel" autoComplete="tel" required placeholder="+34..." />
          </label>
        </div>
        <label>
          {t.email}
          <input name="email" autoComplete="email" type="email" required placeholder={t.emailPh} />
        </label>
        <label>
          {t.message}
          <textarea name="message" rows={5} placeholder={t.messagePh} />
        </label>
        <button className="submit-button" type="submit" disabled={status === "sending"}>
          <Send size={18} />
          {status === "sending" ? t.sending : t.submit}
        </button>
        {status === "sent" && <p className="form-success" role="status" aria-live="polite">{t.success}</p>}
        {status === "error" && <p className="form-error" role="alert">{t.error}</p>}
      </form>
    );
  }

  // Kompakt variant (kald DE/EN-trafikk og boligsider): kort ett-trinns skjema.
  if (!full) {
    return (
      <form className="lead-form" ref={formRef} onSubmit={onSubmit}>
        <ContactSpamTrap />
        <div className="form-grid">
          <label>
            {t.name}
            <input name="name" autoComplete="name" required placeholder={t.namePh} />
          </label>
          <label>
            {t.phone}
            <input name="phone" autoComplete="tel" inputMode="tel" placeholder="+34..." />
          </label>
        </div>
        <label>
          {t.email}
          <input name="email" autoComplete="email" type="email" required placeholder={t.emailPh} />
        </label>
        {!propertyRef && (
          <div className="form-grid">
            <label>
              {t.area}
              <select name="preferred_area" defaultValue={t.areaOptions[0]}>
                {t.areaOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label>
              {t.budget}
              <input name="budget" placeholder={t.budgetPh} />
            </label>
          </div>
        )}
        <label>
          {t.message}
          <textarea
            name="message"
            rows={5}
            placeholder={propertyTitle ? t.messagePhProp(propertyTitle) : t.messagePh}
          />
        </label>
        <button className="submit-button" disabled={status === "sending"} type="submit">
          <Send size={18} />
          {status === "sending" ? t.sending : t.submit}
        </button>
        {status === "sent" && <p className="form-success" role="status" aria-live="polite">{t.success}</p>}
        {status === "error" && <p className="form-error" role="alert">{t.error}</p>}
      </form>
    );
  }

  // Full variant: to trinn (progressiv profilering) for å senke terskelen.
  return (
    <form className="lead-form" ref={formRef} onSubmit={onSubmit}>
        <ContactSpamTrap />
      <div className="form-steps">
        <span className={step === 1 ? "active" : ""} aria-current={step === 1 ? "step" : undefined}>{t.step1}</span>
        <span className={step === 2 ? "active" : ""} aria-current={step === 2 ? "step" : undefined}>{t.step2}</span>
      </div>

      <div hidden={step !== 1}>
        <p className="form-step-lead">{t.step1Lead}</p>
        <div className="form-grid">
          <label>
            {t.name}
            <input name="name" autoComplete="name" required placeholder={t.namePh} />
          </label>
          <label>
            {t.phone}
            <input name="phone" autoComplete="tel" inputMode="tel" placeholder="+34..." />
          </label>
        </div>
        <label>
          {t.email}
          <input name="email" autoComplete="email" type="email" required placeholder={t.emailPh} />
        </label>
        <label>
          {t.purchaseGoal}
          <select name="purchase_goal" defaultValue={t.purchaseGoalOptions[0]}>
            {t.purchaseGoalOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <div className="form-step-actions">
          <button type="button" className="submit-button" onClick={goNext}>
            {t.next}
          </button>
          <button type="submit" className="text-button" disabled={status === "sending"}>
            {status === "sending" ? t.sending : t.sendNow}
          </button>
        </div>
      </div>

      <div hidden={step !== 2}>
        <p className="form-step-lead">{t.step2Lead}</p>
        {!propertyRef && (
          <div className="form-grid">
            <label>
              {t.area}
              <select name="preferred_area" defaultValue={t.areaOptions[0]}>
                {t.areaOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </label>
            <label>
              {t.budget}
              <input name="budget" placeholder={t.budgetPh} />
            </label>
          </div>
        )}
        <div className="form-grid">
          <label>
            {t.propertyType}
            <select name="property_type" defaultValue={t.propertyTypeOptions[0]}>
              {t.propertyTypeOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            {t.bedrooms}
            <input name="bedrooms" type="number" min="1" placeholder="2" />
          </label>
        </div>
        <label>
          {t.timeline}
          <select name="timeline" defaultValue={t.timelineOptions[1]}>
            {t.timelineOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <div className="form-grid">
          <label>
            {t.financing}
            <select name="financing_status" defaultValue={t.financingOptions[3]}>
              {t.financingOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
          <label>
            {t.spainExp}
            <select name="spain_experience" defaultValue={t.spainExpOptions[0]}>
              {t.spainExpOptions.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          {t.nextStep}
          <select name="next_step" defaultValue={t.nextStepOptions[0]}>
            {t.nextStepOptions.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label>
          {t.message}
          <textarea
            name="message"
            rows={4}
            placeholder={propertyTitle ? t.messagePhProp(propertyTitle) : t.messagePh}
          />
        </label>
        <div className="form-step-actions">
          <button type="button" className="text-button" onClick={() => setStep(1)}>
            {t.back}
          </button>
          <button type="submit" className="submit-button" disabled={status === "sending"}>
            <Send size={18} />
            {status === "sending" ? t.sending : t.submit}
          </button>
        </div>
      </div>

      {status === "sent" && <p className="form-success" role="status" aria-live="polite">{t.success}</p>}
      {status === "error" && <p className="form-error" role="alert">{t.error}</p>}
    </form>
  );
}
