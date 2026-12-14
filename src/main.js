import { readPublicConfig } from "./config.js";


function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(href, label, className = "") {
  const node = element("a", className, label);
  node.href = href;
  if (href.startsWith("https://")) {
    node.target = "_blank";
    node.rel = "noopener noreferrer";
  }
  return node;
}

function makeHeader(brand, note, links) {
  const header = element("header", "site-header");
  const brandLink = link("#top", brand, "brand");
  brandLink.setAttribute("aria-label", brand + " home");
  const nav = element("nav", "site-nav");
  nav.setAttribute("aria-label", "Main navigation");
  for (const item of links) nav.append(link(item.href, item.label));
  header.append(brandLink, nav, element("span", "header-note", note));
  return header;
}

function makeCard(title, copy, href, action) {
  const card = element("article", "feature-card");
  card.append(element("h3", "", title), element("p", "body-copy", copy));
  if (href && action) card.append(link(href, action, "text-link"));
  return card;
}

function makeSection(id, eyebrow, title, copy, cards = []) {
  const section = element("section", "content-section");
  section.id = id;
  section.append(
    element("p", "eyebrow", eyebrow),
    element("h2", "", title),
    element("p", "section-copy", copy)
  );
  if (cards.length) {
    const grid = element("div", "card-grid");
    for (const card of cards) {
      grid.append(makeCard(card.title, card.copy, card.href, card.action));
    }
    section.append(grid);
  }
  return section;
}

function renderError(root, error) {
  root.replaceChildren();
  const main = element("main", "page-shell");
  const panel = element("section", "panel");
  panel.append(
    element("p", "eyebrow", "OWEB CONFIGURATION"),
    element("h1", "", "This OWeb installation needs valid configuration"),
    element("p", "body-copy", error instanceof Error ? error.message : "The public configuration could not be loaded."),
    element("p", "helper-copy", "Review oweb.config.js. This file contains public settings only. Never add passwords, database credentials, provider tokens or Cloudflare account keys.")
  );
  main.append(panel);
  root.append(main);
}

function appendEngineReleaseDiscovery(section) {
  const panel = element("div", "release-discovery");
  panel.append(
    element("h3", "", "Published Engine downloads"),
    element("p", "release-status", "Checking GitHub Releases…")
  );
  section.append(panel);

  const load = async () => {
    try {
      const response = await fetch("https://api.github.com/repos/OtyaHQ/Otya/releases?per_page=10", {
        headers: { Accept: "application/vnd.github+json" }
      });
      if (!response.ok) throw new Error("GitHub release metadata request failed.");
      const releases = await response.json();
      const release = Array.isArray(releases)
        ? releases.find((item) => !item.draft && Array.isArray(item.assets) && item.assets.length > 0)
        : null;

      if (!release) {
        panel.replaceChildren(
          element("h3", "", "Published Engine downloads"),
          element("p", "release-status", "No downloadable Engine release is currently published."),
          link("https://github.com/OtyaHQ/Otya/releases", "Check GitHub Releases", "text-link")
        );
        return;
      }

      const releaseUrl = new URL(release.html_url);
      if (releaseUrl.protocol !== "https:" || releaseUrl.hostname !== "github.com" ||
          !releaseUrl.pathname.startsWith("/OtyaHQ/Otya/releases/")) {
        throw new Error("Unexpected release URL.");
      }

      const links = element("ul", "release-assets");
      for (const asset of release.assets) {
        if (!asset || typeof asset.name !== "string" || typeof asset.browser_download_url !== "string") continue;
        let assetUrl;
        try {
          assetUrl = new URL(asset.browser_download_url);
        } catch {
          continue;
        }
        if (assetUrl.protocol !== "https:" || assetUrl.hostname !== "github.com" ||
            !assetUrl.pathname.startsWith("/OtyaHQ/Otya/releases/download/")) continue;
        const item = element("li", "release-asset");
        item.append(link(assetUrl.href, asset.name, "text-link"));
        links.append(item);
      }

      const heading = element("p", "release-status",
        (release.name || release.tag_name) + (release.prerelease ? " · prerelease" : ""));
      panel.replaceChildren(element("h3", "", "Published Engine downloads"), heading);
      if (links.children.length) panel.append(links);
      else panel.append(element("p", "release-status", "The latest published release has no verified downloadable assets."));
      panel.append(link(releaseUrl.href, "Open release notes", "text-link"));
    } catch {
      panel.replaceChildren(
        element("h3", "", "Published Engine downloads"),
        element("p", "release-status", "Release information is temporarily unavailable. GitHub Releases is the authoritative download page."),
        link("https://github.com/OtyaHQ/Otya/releases", "Open GitHub Releases", "text-link")
      );
    }
  };

  void load();
}

function renderPortal(root, config) {
  root.replaceChildren();
  const header = makeHeader("Otya", "The Otya web portal", [
    { href: "#products", label: "Products" },
    { href: "#engine", label: "Engine" },
    { href: "#developers", label: "Developers" },
    { href: "#console", label: "Console" }
  ]);

  const main = element("main", "page-shell");
  main.id = "top";

  const hero = element("section", "hero");
  hero.append(
    element("span", "eyebrow", "THE OTYA ECOSYSTEM"),
    element("h1", "", config.productName),
    element("p", "hero-copy", config.tagline),
    element("p", "body-copy", "Otya builds independent software with clear ownership of identity, data and infrastructure. Products are made available only after their release and security requirements are met.")
  );
  const actions = element("div", "actions");
  actions.append(
    link("#products", "Explore Opoint", "primary-link"),
    link("#engine", "Explore Otya Engine", "secondary-link")
  );
  hero.append(actions);

  const productSection = makeSection(
    "products",
    "THE FIRST BUSINESS PRODUCT",
    "Opoint: Otya's internal business system.",
    "Opoint is Otya's internal business and workforce platform. Its Android and browser clients serve authorized company users; it is not a public SaaS or open customer-signup service.",
    [
      {
        title: "Opoint Android and web",
        copy: "Authorized Otya users access the same internal business system from mobile and browser. Identity is shared through OID; Opoint controls company and role permissions."
      },
      {
        title: "OWeb browser workspace",
        copy: "The browser client for the same Opoint company, branches, inventory and authorized business workflows. It does not create a second business database.",
        href: "#opoint-web",
        action: "Browser experience"
      },
      {
        title: "Private company workspace",
        copy: "Opoint business data, staff access, financial records and operational details remain inside Otya's private systems. Public visitors cannot access the workspace."
      }
    ]
  );

  const engineSection = makeSection(
    "engine",
    "HEADLESS APPLICATION FOUNDATION",
    "Otya Engine runs where you install it.",
    "The Engine is a portable runtime, library and command-line installation toolkit. It is not an operating system and does not need its own end-user website or mobile app.",
    [
      {
        title: "Installation status",
        copy: "Otya Engine remains experimental. No supported installer, platform compatibility commitment or production recovery process has been released. Do not use it for production workloads."
      },
      {
        title: "Language and runtime status",
        copy: "The .ot language, compiler, runtime, package format and SDK are still under development. No stable third-party application or integration contract has been published."
      },
      {
        title: "Release packages",
        copy: "A supported Engine binary is not yet available. Any future package must have verified signing, version compatibility, upgrade and recovery evidence before publication."
      }
    ]
  );
  appendEngineReleaseDiscovery(engineSection);

  const developerSection = makeSection(
    "developers",
    "BUILD ON OTYA",
    "A platform for independent applications.",
    "The developer portal will bring together Engine documentation, SDKs, examples, distribution packages and provider integration guides. Developer account management is a separate authenticated service and is not implemented by this public page yet.",
    [
      {
        title: "License and contributions",
        copy: "The Engine repository is publicly visible, but no approved open-source license or contribution agreement is published. Public visibility alone does not grant redistribution rights. Do not treat the project as open source or submit code until its license, trademark and governance terms are approved."
      },
      {
        title: "Public developer information",
        copy: "OHub is the approved public developer and partner documentation surface. It contains public-safe product guidance, contribution policy and verified technical information.",
        href: "https://github.com/OtyaHQ/OHub",
        action: "Open OHub documentation"
      },
      {
        title: "Create a distribution",
        copy: "The intended workflow produces editable source, tests, API contracts, database requirements and a versioned distribution manifest."
      }
    ]
  );

  const consoleSection = makeSection(
    "console",
    "PRIVATE OPERATOR AREA",
    "Otya Console",
    "The future operator console will administer Otya-owned services and projects. A customer's Engine console remains local or customer-hosted. These are not one shared customer control plane.",
    [
      {
        title: "Otya infrastructure",
        copy: "Otya's own Cloudflare account may host the official Otya website and Otya-operated services. Its credentials remain on the server or in protected CI secrets, never in browser JavaScript."
      },
      {
        title: "Customer infrastructure",
        copy: "A customer connects their own Cloudflare, Supabase or other supported account from their own Engine installation. The Otya Cloudflare account is never the customer's default deployment target."
      },
      {
        title: "Account security",
        copy: "Console sign-in, roles, provider OAuth and server-side authorization must be implemented before this area can manage real infrastructure."
      }
    ]
  );

  const webSection = makeSection(
    "opoint-web",
    "INTERNAL OPOINT WEB CLIENT",
    "Opoint in your browser.",
    "OWeb is the browser client for Otya's internal Opoint installation. It uses the approved OEnd/OID session boundary and Opoint's company permissions; it is not an external customer-hosted service."
  );

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Otya · Independent software and infrastructure"),
    element("span", "", "Public portal · Private operator services")
  );

  main.append(hero, productSection, engineSection, developerSection, consoleSection, webSection);
  root.append(header, main, footer);
}

function renderOpointWorkspace(root, config) {
  root.replaceChildren();
  const header = makeHeader("Opoint", "Opoint browser workspace", [
    { href: "#workspace", label: "Workspace" },
    { href: "#security", label: "Security" }
  ]);

  const main = element("main", "page-shell");
  main.id = "top";
  const hero = element("section", "hero");
  hero.append(
    element("span", "eyebrow", "THE SAME OPOINT BUSINESS SYSTEM"),
    element("h1", "", config.productName),
    element("p", "hero-copy", config.tagline),
    element("p", "body-copy", "OWeb is the browser client for the same Opoint installation used by the Android app. Your company, branches, staff permissions and financial records remain controlled by Opoint.")
  );

  const workspace = element("section", "panel");
  workspace.id = "workspace";
  workspace.append(
    element("p", "eyebrow", "OTYA INTERNAL OPOINT INSTALLATION"),
    element("h2", "", "Browser workspace setup"),
    element("p", "body-copy", config.opointApiBaseUrl
      ? "An Opoint API base address is present in public configuration. This does not prove that the internal API is reachable, compatible or authenticated."
      : "This web package has not yet been configured with the approved Otya Opoint API address.")
  );
  workspace.append(element("span", "status-pill", config.opointApiBaseUrl
    ? "API address configured · not verified"
    : "Opoint API address required"));

  workspace.append(element("p", "helper-copy", "Secure browser sign-in is disabled until the OEnd/OID browser-session bridge, API compatibility checks, CSRF/Origin protections and session revocation tests are complete. Do not enter credentials into this starter page."));
  const security = element("section", "content-section");
  security.id = "security";
  security.append(
    element("p", "eyebrow", "SECURITY BOUNDARY"),
    element("h2", "", "Opoint remains the authority."),
    element("p", "section-copy", "OWeb calls authorized Opoint API routes through the approved OEnd boundary. It never connects directly to the business database. Public configuration contains URLs only; identity, provider credentials and privileged operations remain server-side.")
  );

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Private Otya Opoint installation"),
    element("span", "", "Android and web use the same business API")
  );

  main.append(hero, workspace, security);
  root.append(header, main, footer);
}

const root = document.getElementById("app");
if (!root) throw new Error("OWeb root element was not found.");

try {
  const config = readPublicConfig();
  if (config.siteMode === "otya_portal") {
    renderPortal(root, config);
  } else {
    renderOpointWorkspace(root, config);
  }
} catch (error) {
  renderError(root, error);
}
