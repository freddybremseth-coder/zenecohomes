"use client";

type Turnstile = {
  render: (node: HTMLElement, options: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
const api = () => (window as Window & { turnstile?: Turnstile }).turnstile;
let loading: Promise<Turnstile> | undefined;
function load(): Promise<Turnstile> {
  const existing = api();
  if (existing) return Promise.resolve(existing);
  if (!loading) {
    loading = new Promise<Turnstile>((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      const timer = window.setTimeout(() => fail(), 12000);
      function fail() {
        window.clearTimeout(timer);
        script.remove();
        reject(new Error("Security check unavailable"));
      }
      script.onerror = fail;
      script.onload = () => {
        window.clearTimeout(timer);
        const instance = api();
        if (instance) resolve(instance);
        else fail();
      };
      document.head.appendChild(script);
    }).catch(error => { loading = undefined; throw error; });
  }
  return loading;
}

let checking = false;
async function challenge(): Promise<string> {
  if (!sitekey) return "";
  if (checking) throw new Error("Security check already running");
  checking = true;
  try {
    const turnstile = await load();
    return await new Promise<string>((resolve, reject) => {
      const dialog = document.createElement("dialog");
      dialog.setAttribute("aria-label", "Security check");
      dialog.style.cssText = "max-width:calc(100vw - 24px);padding:16px;border:1px solid #999;border-radius:12px;background:white;color:#222";
      const label = document.createElement("p");
      const lang = document.documentElement.lang.slice(0, 2);
      label.textContent = ({no:"Sikkerhetskontroll", nb:"Sikkerhetskontroll", es:"Control de seguridad", de:"Sicherheitsprüfung"} as Record<string,string>)[lang] || "Security check";
      const container = document.createElement("div");
      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = ({no:"Avbryt", nb:"Avbryt", es:"Cancelar", de:"Abbrechen"} as Record<string,string>)[lang] || "Cancel";
      dialog.append(label, container, cancel);
      document.body.append(dialog);
      let widget: string | undefined;
      let done = false;
      const timeout = window.setTimeout(() => finish(), 120000);
      function finish(token?: string) {
        if (done) return;
        done = true;
        window.clearTimeout(timeout);
        try { if (widget !== undefined) turnstile.remove(widget); } catch { /* cleanup */ }
        dialog.remove();
        if (token) resolve(token); else reject(new Error("Security check not completed"));
      }
      cancel.onclick = () => finish();
      dialog.oncancel = event => { event.preventDefault(); finish(); };
      try {
        dialog.showModal();
        widget = turnstile.render(container, {
          sitekey, action: "contact", appearance: "interaction-only", size: "flexible",
          callback: (token: string) => finish(token),
          "error-callback": () => finish(),
          "expired-callback": () => finish(),
          "timeout-callback": () => finish(),
        });
        if (done && widget !== undefined) turnstile.remove(widget);
      } catch { finish(); }
    });
  } finally { checking = false; }
}

// Each submission obtains a fresh one-use token. Existing callers retain Response semantics.
export async function submitProtectedContact(path: string, init: RequestInit): Promise<Response> {
  try {
    if (path !== "/api/contact" || typeof init.body !== "string") throw new Error("Invalid contact request");
    const token = await challenge();
    const body = JSON.parse(init.body);
    if (token) body.turnstile_token = token;
    return await fetch(path, { ...init, body: JSON.stringify(body) });
  } catch {
    return new Response(JSON.stringify({ accepted: false, code: "contact_security_failed" }), {
      status: 503, headers: { "Content-Type": "application/json" },
    });
  }
}
