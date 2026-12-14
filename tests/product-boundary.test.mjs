import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const readme = read("README.md");
const architecture = read("docs/ARCHITECTURE.md");
const productDocs = read("docs/WEB_PORTAL_AND_OPPOINT_CLIENT.md");

test("Opoint is documented as an internal Otya platform, not a released customer-hosted product", () => {
  assert.match(readme, /private internal business platform/);
  assert.match(readme, /external customer distribution and customer-hosted installations are not currently approved/);
  assert.match(architecture, /internal browser workspace for authorized Otya staff/);
  assert.match(architecture, /External customer provisioning, customer-owned Opoint installations and third-party hosting are future proposals only/);
  assert.match(productDocs, /External customer-hosted Opoint installations are not part of the current approved product scope/);
  assert.doesNotMatch(readme, /Customer Opoint browser workspace/);
  assert.doesNotMatch(architecture, /Each customer company installs OWeb/);
});

test("OWeb separates its public portal from the protected internal workspace", () => {
  assert.match(readme, /otya_portal/);
  assert.match(readme, /opoint_workspace/);
  assert.match(architecture, /public portal may be served publicly/);
  assert.match(architecture, /same-origin OWeb server route\/BFF/);
  assert.match(architecture, /Opoint verifies the authenticated user's active company membership/);
});
