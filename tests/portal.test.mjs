import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const discoveryPath = new URL("../public/.well-known/otya-engine.json", import.meta.url);

test("publishes machine-readable Engine discovery without claiming a released installer", async () => {
  const descriptor = JSON.parse(await readFile(discoveryPath, "utf8"));
  assert.equal(descriptor.product.repository, "https://github.com/OtyaHQ/Otya");
  assert.equal(descriptor.distribution.releases_page, "https://github.com/OtyaHQ/Otya/releases");
  assert.equal(descriptor.distribution.releases_list_api, "https://api.github.com/repos/OtyaHQ/Otya/releases");
  assert.equal(descriptor.release_status_policy.source_of_truth, "The public GitHub Releases API");
  assert.equal(descriptor.runtime_ownership.hosted_by_otya, false);
});

test("OWeb homepage points to the shared Opoint web client and Engine release discovery", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /https:\/\/opoint\.otya\.site\//);
  assert.match(source, /https:\/\/github\.com\/OtyaHQ\/Otya\/releases/);
  assert.match(source, /\.well-known\/otya-engine\.json/);
  assert.match(source, /Cloudflare tokens and other provider credentials must never be placed in browser JavaScript/);
  assert.match(source, /api.github.com\/repos\/OtyaHQ\/Otya\/releases/);
  assert.match(source, /browser_download_url/);
});
