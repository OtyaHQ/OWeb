import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("OWeb is the Opoint browser client, not the corporate website or developer portal", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /authenticated browser client for Opoint/);
  assert.match(source, /public Otya corporate website remains on its existing OEnd asset route/);
  assert.match(source, /OHub is the public developer and partner documentation repository/);
  assert.doesNotMatch(source, /api\.github\.com\/repos\/OtyaHQ\/Otya\/releases/);
  assert.doesNotMatch(source, /renderPortal/);
});

test("OWeb never makes browser requests to product databases or external providers", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /fetch\s*\(/);
  assert.doesNotMatch(source, /localStorage|sessionStorage|indexedDB/);
  assert.doesNotMatch(source, /CLOUDFLARE_API_TOKEN|DATABASE_URL|PAYMENT_API_KEY/);
});
