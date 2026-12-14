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
  }
  assert.match(readme, /not a shared multi-customer SaaS/);
  assert.match(architecture, /no shared cross-customer Opoint database/i);
  assert.match(productDocs, /not a shared cross-customer tenant pool/i);
  assert.match(architecture, /existing Otya-operated Opoint environment/);
  assert.match(architecture, /Each standalone customer company installs its own Opoint/);
});

test("OWeb is the Opoint browser workspace; public corporate site and OHub remain separate", () => {
  assert.match(readme, /OWeb is the authenticated browser workspace/);
  assert.match(architecture, /public Otya corporate website stays on the existing OEnd asset route/);
  assert.match(architecture, /OHub remains the public developer and partner documentation surface/);
  assert.doesNotMatch(readme, /official public Otya website/);
});

test("browser does not store credentials or connect directly to the business database", () => {
  assert.match(readme, /same-origin OWeb routes/);
  assert.match(readme, /server-side BFF/);
  assert.match(readme, /never connect directly to the business database/i);
  assert.match(architecture, /host-only Secure, HttpOnly/);
  assert.match(architecture, /exact Origin and CSRF protections/);
});
