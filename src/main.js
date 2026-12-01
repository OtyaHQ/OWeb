import { readPublicConfig } from "./config.js";

const OTYA_REPOSITORY_URL = "https://github.com/OtyaHQ/Otya";
const OPOINT_REPOSITORY_URL = "https://github.com/OtyaHQ/OPoint";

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
    element("p", "body-copy", "Otya builds independent software that people and organizations can install, operate and control on their own infrastructure.")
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
    "One Opoint system. Android and web.",
    "Opoint is one business-management application. Its Android app and OWeb browser workspace are two ways to use the same Opoint installation and business rules.",
    [
      {
        title: "Opoint Android",
        copy: "The mobile application for business owners and staff. It connects to the company's own Opoint installation.",
        href: OPOINT_REPOSITORY_URL,
        action: "Opoint project"
      },
      {
        title: "OWeb browser workspace",
        copy: "The browser client for the same Opoint company, branches, inventory and authorized business workflows. It does not create a second business database.",
        href: "#opoint-web",
        action: "Browser experience"
      },
      {
        title: "Customer-owned operation",
        copy: "Each company controls its installation, database, domains, credentials and provider accounts. Otya does not host customer businesses by default."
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
        title: "Install locally",
        copy: "Run the Engine on a supported Linux computer or customer server. An offline installation is a target: download and verify the packages first, then operate locally.",
        href: OTYA_REPOSITORY_URL,
        action: "Engine source on GitHub"
      },
      {
        title: "Build applications",
        copy: "Developers can build their own products on the Engine, bring their own database and choose supported integrations.",
        href: "#developers",
        action: "Developer information"
      },
      {
        title: "Release packages",
        copy: "GitHub Releases is the planned canonical download channel for versioned Engine binaries. The public release installer is not yet available."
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
        title: "Source and contributions",
        copy: "Explore the Engine source, current implementation, issues and contribution process.",
        href: OTYA_REPOSITORY_URL,
        action: "Open Engine repository"
      },
      {
        title: "Opoint application source",
        copy: "Opoint's application source and product documentation live in its own repository.",
        href: OPOINT_REPOSITORY_URL,
        action: "Open Opoint repository"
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
    "THE OPOINT WEB CLIENT",
    "Opoint in your browser.",
    "When OWeb is deployed in opoint_workspace mode, it becomes the browser client for one customer's Opoint API. The browser uses a reviewed same-origin session boundary; it never connects directly to the primary database or carries privileged provider credentials."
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
    element("p", "eyebrow", "CUSTOMER OPOINT INSTALLATION"),
    element("h2", "", "Browser workspace setup"),
    element("p", "body-copy", config.opointApiBaseUrl
      ? "An Opoint API base address is present in public configuration. This does not prove that the API is reachable, compatible or authenticated."
      : "This web package has not yet been configured with the public address of the customer's Opoint API.")
  );
  workspace.append(element("span", "status-pill", config.opointApiBaseUrl
    ? "API address configured · not verified"
    : "Opoint API address required"));

  workspace.append(element("p", "helper-copy", "Secure browser sign-in is disabled until the customer-hosted Opoint session bridge, version check, CSRF/origin protections and session revocation flow are implemented. Do not enter credentials into this starter page."));
  const security = element("section", "content-section");
  security.id = "security";
  security.append(
    element("p", "eyebrow", "SECURITY BOUNDARY"),
    element("h2", "", "Opoint remains the authority."),
    element("p", "section-copy", "OWeb will call authorized Opoint API routes. It will not connect directly to PostgreSQL, D1, Supabase or any private business database. Public configuration contains URLs only; secrets stay on the customer's server or in the selected provider's secret manager.")
  );

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Customer-owned Opoint installation"),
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
