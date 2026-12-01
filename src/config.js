const MAX_NAME_LENGTH = 120;
const MAX_TAGLINE_LENGTH = 180;

function isLocalHost(hostname) {
  return hostname === "localhost"
    || hostname === "127.0.0.1"
    || hostname === "[::1]";
}

function parsePublicUrl(value, fieldName, { allowPath = true } = {}) {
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
  if (!allowPath && parsed.pathname !== "/") {
    throw new TypeError(fieldName + " must be an origin without a path.");
  }

  const path = allowPath ? parsed.pathname.replace(/\/+$/, "") : "";
  return parsed.origin + path;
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

  return Object.freeze({
    businessName: cleanText(raw.businessName, "Your business", MAX_NAME_LENGTH, "businessName"),
    tagline: cleanText(raw.tagline, "Your business website, connected to Opoint.", MAX_TAGLINE_LENGTH, "tagline"),
    opointWorkspaceUrl: parsePublicUrl(raw.opointWorkspaceUrl, "opointWorkspaceUrl"),
    opointApiBaseUrl: parsePublicUrl(raw.opointApiBaseUrl, "opointApiBaseUrl")
  });
}
