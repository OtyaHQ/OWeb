import test from "node:test";
import assert from "node:assert/strict";
import { readPublicConfig } from "../src/config.js";

test("uses safe defaults when no customer config is supplied", () => {
  const config = readPublicConfig({});
  assert.equal(config.productName, "Opoint Web");
  assert.equal(config.opointApiBaseUrl, "");
});

test("accepts customer-owned HTTPS API URLs and normalizes trailing slashes", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      productName: "Opoint Web",
      tagline: "Access Opoint from a browser.",
      opointApiBaseUrl: "https://api.example.com/v1/opoint/"
    }
  });
  assert.equal(config.opointApiBaseUrl, "https://api.example.com/v1/opoint");
});

test("allows localhost HTTP only for local development", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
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
