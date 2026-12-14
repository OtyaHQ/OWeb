import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const readme = read("README.md");
const architecture = read("docs/ARCHITECTURE.md");
const productDocs = read("docs/WEB_PORTAL_AND_OPPOINT_CLIENT.md");

test("Opoint keeps distinct Otya ecosystem and customer-owned deployment profiles", () => {
  for (const source of [readme, architecture, productDocs]) {
    assert.match(source, /otya_ecosystem/);
    assert.match(source, /customer_owned/);
    assert.match(source, /not a shared multi-customer SaaS|not a shared customer database|not a shared SaaS tenant pool/i);
  }
  assert.match(architecture, /existing Otya-operated Opoint environment/);
  assert.match(architecture, /customer owns its host, domain, database/);
});

test("OWeb is the Opoint browser workspace; public corporate site and OHub remain separate", () => {
  assert.match(readme, /OWeb is the authenticated browser workspace/);
  assert.match(architecture, /public corporate website remains on its existing OEnd asset route/);
  assert.match(architecture, /OHub.*public developer and partner documentation/);
  assert.doesNotMatch(readme, /official public Otya website/);
});

test("browser does not store credentials or connect directly to the business database", () => {
  assert.match(readme, /same-origin.*BFF/i);
  assert.match(readme, /never connect directly to the primary Opoint database/i);
  assert.match(architecture, /host-only Secure, HttpOnly/);
  assert.match(architecture, /CSRF and exact Origin/);
});
