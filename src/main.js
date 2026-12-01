import { readPublicConfig } from "./config.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderError(root, error) {
  root.replaceChildren();
  const main = element("main", "page-shell");
  const card = element("section", "panel");
  card.append(
    element("p", "eyebrow", "OWEB CONFIGURATION"),
    element("h1", "", "This OWeb installation needs valid configuration"),
    element("p", "body-copy", error instanceof Error ? error.message : "The public configuration could not be loaded."),
    element("p", "helper-copy", "Review oweb.config.js. Keep passwords, database credentials and private API tokens out of this file.")
  );
  main.append(card);
  root.append(main);
}

function render(root, config) {
  root.replaceChildren();

  const header = element("header", "site-header");
  const brand = element("a", "brand", "OWeb");
  brand.href = "#main";
  brand.setAttribute("aria-label", "OWeb home");
  header.append(brand, element("span", "header-note", "Opoint in your browser"));

  const main = element("main", "page-shell");
  main.id = "main";

  const hero = element("section", "hero");
  hero.append(
    element("span", "eyebrow", "OPOINT FOR YOUR COMPUTER"),
    element("h1", "", config.productName),
    element("p", "hero-copy", config.tagline)
  );

  const panel = element("section", "panel");
  panel.append(
    element("p", "eyebrow", "YOUR OPOINT INSTALLATION"),
    element("h2", "", "One business. One connected workspace."),
    element("p", "body-copy", "Use OWeb to access your own Opoint installation from a browser. Opoint remains responsible for business data, staff access and financial operations.")
  );

  const status = config.opointApiBaseUrl
    ? "Opoint API address configured — connection and authentication not yet verified."
    : "Opoint API address not configured.";
  panel.append(element("span", "status-pill", status));

  const detail = config.opointApiBaseUrl
    ? "The API address is public configuration only. Live workspace access stays disabled until the customer-hosted Opoint session bridge, API compatibility check and browser security controls are implemented."
    : "Set the public API base URL for this customer's Opoint installation after its API and secure browser session are ready.";
  panel.append(element("p", "helper-copy", detail));

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Customer-operated installation"),
    element("span", "", "No shared Otya hosting")
  );

  main.append(hero, panel);
  root.append(header, main, footer);
}

const root = document.getElementById("app");
if (!root) throw new Error("OWeb root element was not found.");

try {
  render(root, readPublicConfig());
} catch (error) {
  renderError(root, error);
}
