import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
const read = path => fs.readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = read("src/lib/contact-turnstile-server.ts");
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const { verifyContactChallenge: verify } = await import("data:text/javascript;base64," + Buffer.from(compiled).toString("base64"));

test("Turnstile verification is opt-in during migration but fail-closed when required", async () => {
  const prior = { required: process.env.CONTACT_TURNSTILE_REQUIRED, secret: process.env.TURNSTILE_SECRET_KEY, fetch: globalThis.fetch };
  const set = (key, value) => value === undefined ? delete process.env[key] : process.env[key] = value;
  let calls = 0;
  let result = { success:true, hostname:"www.zenecohomes.com", action:"contact" };
  try {
    delete process.env.CONTACT_TURNSTILE_REQUIRED;
    delete process.env.TURNSTILE_SECRET_KEY;
    globalThis.fetch = async (url, init) => {
      calls++;
      assert.equal(url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
      assert.equal(init.body.get("secret"), "fixture");
      assert.equal(init.body.get("response"), "token");
      return Response.json(result);
    };
    assert.equal(await verify(undefined), "ok");
    process.env.CONTACT_TURNSTILE_REQUIRED = "true";
    assert.equal(await verify("token"), "unavailable");
    process.env.TURNSTILE_SECRET_KEY = "fixture";
    for (const token of [undefined, "", {}, "x".repeat(2049)]) assert.equal(await verify(token), "invalid");
    assert.equal(calls, 0);
    assert.equal(await verify("token"), "ok");
    for (const hostname of ["zenecohomes.com", "care.zenecohomes.com"]) {
      result = { success:true, hostname, action:"contact" };
      assert.equal(await verify("token"), "ok");
    }
    for (const invalid of [
      {success:false, hostname:"www.zenecohomes.com", action:"contact", "error-codes":["timeout-or-duplicate"]},
      {success:true, hostname:"evil.example", action:"contact"},
      {success:true, hostname:"www.zenecohomes.com", action:"other"},
    ]) {
      result = invalid;
      assert.equal(await verify("token"), "invalid");
    }
    globalThis.fetch = async () => new Response(null,{status:503});
    assert.equal(await verify("token"), "unavailable");
    globalThis.fetch = async () => { throw Error("offline"); };
    assert.equal(await verify("token"), "unavailable");
  } finally {
    set("CONTACT_TURNSTILE_REQUIRED", prior.required);
    set("TURNSTILE_SECRET_KEY", prior.secret);
    globalThis.fetch = prior.fetch;
  }
});

test("contact gate runs before CRM and metrics", () => {
  const route = read("src/app/api/contact/route.ts");
  const gate = route.indexOf("await verifyContactChallenge(body.turnstile_token)");
  assert.ok(gate > 0 && gate < route.indexOf("await sendLead("));
  assert.ok(gate < route.indexOf("await Promise.all(["));
});
