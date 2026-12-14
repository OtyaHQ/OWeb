import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("publishes machine-readable Engine discovery without claiming an installable release", async () => {
  const descriptor = JSON.parse(await readFile(new URL("../public/.well-known/otya-engine.json", import.meta.url), "utf8"));
  assert.equal(descriptor.product.repository, "https://github.com/OtyaHQ/Otya");
  assert.equal(descriptor.distribution.provider, "GitHub Releases");
  assert.equal(descriptor.distribution.releases_list_api, "https://api.github.com/repos/OtyaHQ/Otya/releases");
  assert.equal(descriptor.release_status_policy.source_of_truth, "The public GitHub Releases API");
  assert.equal(descriptor.runtime_ownership.hosted_by_otya, false);
});

test("public portal does not expose the private Opoint source repository", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /github\.com\/OtyaHQ\/OPoint/i);
  assert.doesNotMatch(source, /OPoint_REPOSITORY_URL/);
  assert.match(source, /Otya's internal business and workforce platform/);
  assert.match(source, /https:\/\/github\.com\/OtyaHQ\/OHub/);
});

test("portal links real release assets from GitHub metadata rather than constructing filenames", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.match(source, /api.github.com\/repos\/OtyaHQ\/Otya\/releases/);
  assert.match(source, /browser_download_url/);
  assert.ok(source.includes("/OtyaHQ/Otya/releases/download/"));
});
test("public portal does not advertise unlicensed Engine source as an open contribution program", async () => {
  const source = await readFile(new URL("../src/main.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /OTYA_REPOSITORY_URL/);
  assert.doesNotMatch(source, /Engine source on GitHub|Open Engine repository/);
  assert.match(source, /no approved open-source license or contribution agreement/);
  assert.match(source, /Public visibility alone does not grant redistribution rights/);
});
