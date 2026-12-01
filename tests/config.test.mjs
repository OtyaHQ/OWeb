import test from "node:test";
import assert from "node:assert/strict";
import { readPublicConfig } from "../src/config.js";

test("uses safe defaults when no customer config is supplied", () => {
  const config = readPublicConfig({});
  assert.equal(config.businessName, "Your business");
  assert.equal(config.opointWorkspaceUrl, "");
  assert.equal(config.opointApiBaseUrl, "");
});

test("accepts customer-owned HTTPS URLs and normalizes trailing slashes", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      businessName: "Example Business",
      tagline: "A business website.",
      opointWorkspaceUrl: "https://workspace.example.com/",
      opointApiBaseUrl: "https://api.example.com/v1/opoint/"
    }
  });
  assert.equal(config.opointWorkspaceUrl, "https://workspace.example.com");
  assert.equal(config.opointApiBaseUrl, "https://api.example.com/v1/opoint");
});

test("allows localhost HTTP only for local development", () => {
  const config = readPublicConfig({
    OWEB_CONFIG: {
      opointWorkspaceUrl: "http://localhost:3000",
      opointApiBaseUrl: "http://127.0.0.1:8787"
    }
  });
  assert.equal(config.opointWorkspaceUrl, "http://localhost:3000");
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
