// Never trust client-supplied success flags, source labels or host headers.
const allowedHosts = new Set(["zenecohomes.com", "www.zenecohomes.com", "care.zenecohomes.com"]);
export async function verifyContactChallenge(token: unknown): Promise<"ok" | "invalid" | "unavailable"> {
  const required = process.env.CONTACT_TURNSTILE_REQUIRED === "true";
  if (!required && (token === undefined || token === "")) return "ok";
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "unavailable";
  if (typeof token !== "string" || !token || token.length > 2048) return "invalid";
  try {
    const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return "unavailable";
    const result = await response.json();
    return result.success === true && allowedHosts.has(result.hostname) && result.action === "contact"
      ? "ok" : "invalid";
  } catch {
    return "unavailable";
  }
}
