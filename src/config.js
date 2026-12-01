const MAX_NAME_LENGTH = 120;
const MAX_TAGLINE_LENGTH = 180;
const SITE_MODES = new Set(["otya_portal", "opoint_workspace"]);

function isLocalHost(hostname) {
  return hostname === "localhost"
    || hostname === "127.0.0.1"
    || hostname === "[::1]";
}

function parsePublicUrl(value, fieldName) {
  if (typeof value !== "string" || value.trim() === "") return "";

  let parsed;
  try {
    parsed = new URL(value.trim());
  } catch {
    throw new TypeError(fieldName + " must be an absolute HTTP or HTTPS URL.");
  }

  const local = isLocalHost(parsed.hostname);
  if (parsed.protocol !== "https:" && !(local && parsed.protocol === "http:")) {
    throw new TypeError(fieldName + " must use HTTPS, except for localhost development.");
  }
  if (parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new TypeError(fieldName + " must not contain credentials, a query string or a fragment.");
  }

  return parsed.origin + parsed.pathname.replace(/\/+$/, "");
}

function cleanText(value, fallback, maxLength, fieldName) {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value !== "string") {
    throw new TypeError(fieldName + " must be text.");
  }
  const result = value.trim();
  if (!result || result.length > maxLength || /[\u0000-\u001f\u007f]/.test(result)) {
    throw new TypeError(fieldName + " must be non-empty text within the allowed length.");
  }
  return result;
}

export function readPublicConfig(windowObject = globalThis.window) {
  const raw = windowObject?.OWEB_CONFIG ?? {};
  if (typeof raw !== "object" || raw === null || Array.isArray(raw)) {
    throw new TypeError("OWEB_CONFIG must be a plain object.");
  }

  const siteMode = raw.siteMode ?? "otya_portal";
  if (typeof siteMode !== "string" || !SITE_MODES.has(siteMode)) {
    throw new TypeError("siteMode must be either otya_portal or opoint_workspace.");
  }

  const defaultName = siteMode === "otya_portal" ? "Otya" : "Opoint Web";
  const defaultTagline = siteMode === "otya_portal"
    ? "Independent software. Your infrastructure. Your control."
    : "Use your Opoint business workspace from a browser.";

  return Object.freeze({
    siteMode,
    productName: cleanText(raw.productName, defaultName, MAX_NAME_LENGTH, "productName"),
    tagline: cleanText(raw.tagline, defaultTagline, MAX_TAGLINE_LENGTH, "tagline"),
    opointApiBaseUrl: parsePublicUrl(raw.opointApiBaseUrl, "opointApiBaseUrl")
  });
}
