import { readPublicConfig } from "./config.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function makeSection(id, eyebrow, title, copy) {
  const section = element("section", "content-section");
  section.id = id;
  section.append(
    element("p", "eyebrow", eyebrow),
    element("h2", "", title),
    element("p", "section-copy", copy)
  );
  return section;
}

function renderError(root, error) {
  root.replaceChildren();
  const main = element("main", "page-shell");
  const panel = element("section", "panel");
  panel.append(
    element("p", "eyebrow", "OWEB CONFIGURATION"),
    element("h1", "", "This Opoint installation needs valid configuration"),
    element("p", "body-copy", error instanceof Error ? error.message : "The public configuration could not be loaded."),
    element("p", "helper-copy", "Review oweb.config.js. It contains public display and deployment-profile settings only. Never add passwords, database credentials, provider tokens, session tokens or Cloudflare account keys.")
  );
  main.append(panel);
  root.append(main);
}

function renderWorkspace(root, config) {
  root.replaceChildren();

  const profile = config.deploymentProfile === "customer_owned"
    ? {
        eyebrow: "CUSTOMER-OWNED INSTALLATION",
        title: "Your Opoint installation",
        copy: "This profile is designed for one customer company's independently operated Opoint installation. The customer owns its host, domain, database, identity configuration, provider accounts, secrets and backups. It is not a shared multi-customer service."
      }
    : {
        eyebrow: "OTYA ECOSYSTEM COMPATIBILITY PROFILE",
        title: "Opoint within the Otya ecosystem",
        copy: "This profile preserves the existing Otya-operated Opoint environment and its OEnd/OID integration. It remains separate from the future customer-owned installation profile until a separately tested migration is approved."
      };

  const header = element("header", "site-header");
  const brand = element("a", "brand", "Opoint");
  brand.href = "#top";
  brand.setAttribute("aria-label", "Opoint workspace home");
  const nav = element("nav", "site-nav");
  nav.setAttribute("aria-label", "Workspace navigation");
  for (const [href, label] of [["#workspace", "Workspace"], ["#deployment", "Deployment"], ["#security", "Security"]]) {
    const item = element("a", "", label);
    item.href = href;
    nav.append(item);
  }
  header.append(brand, nav, element("span", "header-note", "Opoint browser workspace"));

  const main = element("main", "page-shell");
  main.id = "top";

  const hero = element("section", "hero");
  hero.append(
    element("span", "eyebrow", "OPoint · ANDROID AND BROWSER"),
    element("h1", "", config.productName),
    element("p", "hero-copy", config.tagline),
    element("p", "body-copy", "OWeb is the authenticated browser client for Opoint. It presents the same business application used by the Opoint mobile client. Opoint remains the authority for companies, branches, staff permissions, inventory, transactions and financial records.")
  );

  const workspace = element("section", "panel");
  workspace.id = "workspace";
  workspace.append(
    element("p", "eyebrow", profile.eyebrow),
    element("h2", "", profile.title),
    element("p", "body-copy", profile.copy),
    element("span", "status-pill", "Static shell · sign-in not enabled")
  );
  workspace.append(
    element("p", "helper-copy", "This build does not yet establish a live Opoint session or make business API requests. Do not enter a password or provider credential here. The browser sign-in and business screens will be enabled only after the matching server-side session/BFF and authorization tests pass.")
  );

  const deployment = makeSection(
    "deployment",
    "TWO DEPLOYMENT PROFILES",
    "One Opoint product. Separate installations.",
    "The Otya ecosystem profile may use OEnd/OID as its shared gateway and identity boundary. The standalone customer-owned profile uses that customer's Opoint API and local identity by default, with optional OIDC federation. Each standalone customer receives an isolated installation; this is not a shared SaaS tenant pool."
  );
  const security = makeSection(
    "security",
    "SECURITY AND DATA OWNERSHIP",
    "Opoint controls every business operation.",
    "OWeb must use same-origin server routes and a protected BFF/session boundary. It must never connect directly to the business database or payment providers, store bearer tokens in browser storage, or hold Cloudflare account credentials. Opoint checks company membership, branch scope and role for every protected operation."
  );

  const boundaries = element("section", "panel");
  boundaries.append(
    element("p", "eyebrow", "NOT PART OF THIS WORKSPACE"),
    element("h2", "", "Corporate website and developer documentation stay separate."),
    element("p", "body-copy", "The public Otya corporate website remains on its existing OEnd asset route. OHub is the public developer and partner documentation repository. OWeb is the Opoint browser workspace, not a marketing website or a replacement for OHub.")
  );

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Opoint · Business application"),
    element("span", "", "OWeb · Browser client")
  );

  main.append(hero, workspace, deployment, security, boundaries);
  root.append(header, main, footer);
}

const root = document.getElementById("app");
if (!root) throw new Error("OWeb root element was not found.");

try {
  renderWorkspace(root, readPublicConfig());
} catch (error) {
  renderError(root, error);
}
