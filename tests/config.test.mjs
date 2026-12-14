import test from "node:test";
import assert from "node:assert/strict";
import { readPublicConfig } from "../src/config.js";

test("defaults to the public Otya portal without any provider connection", () => {
  const config = readPublicConfig({});
  assert.equal(config.siteMode, "otya_portal");
  assert.equal(config.productName, "Otya");
  assert.equal(config.opointApiBaseUrl, "");
});

test("accepts the Opoint browser workspace profile", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      siteMode: "opoint_workspace",
      productName: "Opoint",
      tagline: "Opoint from your browser."
    }
  });
  assert.equal(config.siteMode, "opoint_workspace");
  assert.equal(config.productName, "Opoint");
});

test("rejects unknown public deployment profiles", () => {
  assert.throws(
    () => readPublicConfig({ OWEB_CONFIG: { siteMode: "shared_customer_saas" } }),
    /siteMode must be either/
  );
});

test("accepts the internal Opoint HTTPS API URL and normalizes trailing slashes", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      siteMode: "opoint_workspace",
      productName: "Opoint Web",
      tagline: "Access Opoint from a browser.",
      opointApiBaseUrl: "https://opoint-api.otya.example.invalid/v1/"
    }
  });
  assert.equal(config.opointApiBaseUrl, "https://opoint-api.otya.example.invalid/v1");
});

test("allows localhost HTTP only for local development", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      siteMode: "opoint_workspace",
      opointApiBaseUrl: "http://127.0.0.1:8787"
    }
  });
  assert.equal(config.opointApiBaseUrl, "http://127.0.0.1:8787");
});

test("rejects non-HTTPS public endpoints", () => {
  assert.throws(
    () => readPublicConfig({ OWEB_CONFIG: { opointApiBaseUrl: "http://api.example.com" } }),
    /must use HTTPS/
  );
});

test("rejects URL credentials, query strings and fragments", () => {
  assert.throws(
    () => readPublicConfig({ OWEB_CONFIG: { opointApiBaseUrl: "https://user:pass@api.example.com" } }),
    /must not contain credentials/
  );
  assert.throws(
    () => readPublicConfig({ OWEB_CONFIG: { opointApiBaseUrl: "https://api.example.com/?token=abc" } }),
    /must not contain credentials/
  );
});
