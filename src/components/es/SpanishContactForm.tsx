"use client";

import { submitProtectedContact } from "@/lib/contact-turnstile-client";

import { FormEvent, useRef, useState } from "react";
import { Send } from "lucide-react";
import { trackConfirmedFormSubmission } from "@/lib/form-conversion";

type Props = {
  propertyRef?: string;
  propertyTitle?: string;
  requestType?: string;
  source?: string;
};

export function SpanishContactForm({
  propertyRef,
  propertyTitle,
  requestType = "general",
  source = "zenecohomes-es",
}: Props) {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const startedAtRef = useRef(Date.now());

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await submitProtectedContact("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          locale: "es",
          source,
          property_ref: propertyRef,
          property_title: propertyTitle,
          request_type: requestType,
          page_url: window.location.origin + window.location.pathname,
          form_started_at: startedAtRef.current,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.accepted !== true || !result?.submission_id) throw new Error("request failed");
      trackConfirmedFormSubmission(propertyRef ? "salgsoppgave" : requestType === "general" ? "kontakt" : requestType, result.submission_id);
      setStatus("sent");
      form.reset();
      startedAtRef.current = Date.now();
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="lead-form" onSubmit={onSubmit}>
      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}
      >
        <label>
          Sitio web
          <input name="contact_website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="form-grid">
        <label>
          Nombre
          <input name="name" required placeholder="Tu nombre" />
        </label>
        <label>
          Teléfono
          <input name="phone" placeholder="+34…" />
        </label>
      </div>
      <label>
        Correo electrónico
        <input name="email" type="email" required placeholder="tu@email.com" />
      </label>
      {!propertyRef && (
        <div className="form-grid">
          <label>
            Zona
            <select name="preferred_area" defaultValue="Abierto a recomendaciones">
              <option>Costa Blanca Norte</option>
              <option>Costa Blanca Sur</option>
              <option>Costa Cálida</option>
              <option>Interior</option>
              <option>Abierto a recomendaciones</option>
            </select>
          </label>
          <label>
            Presupuesto
            <input name="budget" placeholder="p. ej. 350.000 €" />
          </label>
        </div>
      )}
      <label>
        ¿Qué estás buscando?
        <textarea
          name="message"
          rows={5}
          placeholder={
            propertyTitle
              ? `Quiero recibir la información completa y actualizada de ${propertyTitle}.`
              : "Cuéntanos brevemente qué tipo de vivienda, zona y estilo de vida buscas."
          }
        />
      </label>
      <button className="submit-button" disabled={status === "sending"} type="submit">
        <Send size={18} />
        {status === "sending" ? "Enviando…" : "Enviar consulta"}
      </button>
      {status === "sent" && (
        <p className="form-success" role="status">
          Gracias. Hemos recibido tu consulta y nos pondremos en contacto contigo.
        </p>
      )}
      {status === "error" && (
        <p className="form-error" role="alert">
          No hemos podido enviar la consulta. Inténtalo de nuevo o contacta directamente con Zen Eco Homes.
        </p>
      )}
    </form>
  );
}
