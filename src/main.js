import { readPublicConfig } from "./config.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(href, label, className) {
  const anchor = element("a", className, label);
  anchor.href = href;
  anchor.rel = "noopener noreferrer";
  return anchor;
}

function renderError(root, error) {
  root.replaceChildren();
  const main = element("main", "page-shell");
  const card = element("section", "panel");
  card.append(
    element("p", "eyebrow", "OWeb configuration"),
    element("h1", "", "This website needs a valid configuration"),
    element("p", "body-copy", error instanceof Error ? error.message : "The public configuration could not be loaded."),
    element("p", "helper-copy", "Review oweb.config.js. Keep all passwords, database credentials and private API tokens out of this file.")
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
  header.append(brand, element("span", "header-note", "A companion to Opoint"));

  const main = element("main", "page-shell");
  main.id = "main";

  const hero = element("section", "hero");
  const badge = element("span", "eyebrow", "BUSINESS WEBSITE");
  const title = element("h1", "", config.businessName);
  const tagline = element("p", "hero-copy", config.tagline);
  hero.append(badge, title, tagline);

  const panel = element("section", "panel");
  panel.append(
    element("p", "eyebrow", "YOUR OPOINT INSTALLATION"),
    element("h2", "", "One business. One connected workspace."),
    element("p", "body-copy", "OWeb is designed to work with your own Opoint installation. Opoint remains responsible for business data, staff access and financial operations.")
  );

  const actions = element("div", "actions");
  if (config.opointWorkspaceUrl) {
    actions.append(link(config.opointWorkspaceUrl, "Open Opoint workspace", "primary-link"));
  } else {
    actions.append(element("span", "status-pill", "Opoint workspace URL not configured"));
  }
  panel.append(actions);

  const connection = element("p", "helper-copy");
  connection.textContent = config.opointApiBaseUrl
    ? "An Opoint API address is configured. Live website data is not connected until the versioned Opoint website API and session integration are enabled."
    : "The Opoint API address is not configured yet. Add the public base URL after the matching Opoint installation and website API are ready.";
  panel.append(connection);

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Powered by Opoint"),
    element("span", "", "Installed and operated by the business")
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
