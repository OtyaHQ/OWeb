import { readPublicConfig } from "./config.js";

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(label, href, className = "text-link", external = false) {
  const node = element("a", className, label);
  node.href = href;
  if (external) {
    node.target = "_blank";
    node.rel = "noopener noreferrer";
  }
  return node;
}

function addLinks(container, items) {
  const actions = element("div", "actions");
  for (const item of items) {
    actions.append(link(item.label, item.href, item.className, item.external));
  }
  container.append(actions);
}

function card({ eyebrow, title, copy, links = [], status }) {
  const node = element("article", "feature-card");
  node.append(
    element("p", "eyebrow", eyebrow),
    element("h3", "", title),
    element("p", "body-copy", copy)
  );
  if (status) node.append(element("p", "status-note", status));
  if (links.length) addLinks(node, links);
  return node;
}

function section(id, eyebrow, title, description) {
  const node = element("section", "content-section");
  node.id = id;
  node.append(
    element("p", "eyebrow", eyebrow),
    element("h2", "", title),
    element("p", "section-copy", description)
  );
  return node;
}

async function loadLatestEngineRelease(container) {
  const fallback = "Release details are temporarily unavailable. The GitHub Releases page is the authoritative download location.";
  container.replaceChildren(element("p", "status-note", "Checking published Engine releases…"));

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
      container.replaceChildren(
        element("p", "status-note", "No downloadable Engine release is currently published."),
        link("Check GitHub Releases", "https://github.com/OtyaHQ/Otya/releases", "text-link", true)
      );
      return;
    }

    const releaseUrl = new URL(release.html_url);
    if (releaseUrl.protocol !== "https:" || releaseUrl.hostname !== "github.com" ||
        !releaseUrl.pathname.startsWith("/OtyaHQ/Otya/releases/")) {
      throw new Error("Unexpected release URL.");
    }

    const heading = element("p", "status-note", `${release.name || release.tag_name}${release.prerelease ? " · prerelease" : ""}`);
    const assetList = element("ul", "release-assets");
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
      item.append(link(asset.name, assetUrl.href, "text-link", true));
      assetList.append(item);
    }

    if (!assetList.children.length) {
      container.replaceChildren(
        heading,
        element("p", "status-note", "A release is published, but it has no verified download links yet."),
        link("Open release notes", releaseUrl.href, "text-link", true)
      );
      return;
    }

    container.replaceChildren(
      heading,
      assetList,
      link("Open release notes", releaseUrl.href, "text-link", true)
    );
  } catch {
    container.replaceChildren(
      element("p", "status-note", fallback),
      link("Open GitHub Releases", "https://github.com/OtyaHQ/Otya/releases", "text-link", true)
    );
  }
}

function render(root, config) {
  root.replaceChildren();

  const header = element("header", "site-header");
  const brand = link("OTYA", "#top", "brand");
  brand.setAttribute("aria-label", "Otya home");
  const nav = element("nav", "site-nav");
  nav.setAttribute("aria-label", "Main navigation");
  for (const item of [
    ["Products", "#products"],
    ["Engine", "#engine"],
    ["Developers", "#developers"],
    ["Owner console", "#owner-console"]
  ]) nav.append(link(item[0], item[1], "nav-link"));
  header.append(brand, nav);

  const main = element("main", "page-shell");
  main.id = "main";

  const hero = element("section", "hero");
  hero.id = "top";
  hero.append(
    element("p", "eyebrow", "THE OTYA ECOSYSTEM"),
    element("h1", "", "Build software. Run it your way."),
    element(
      "p",
      "hero-copy",
      "Otya builds independent software and the Engine foundation behind it. Choose Opoint on Android or in your browser, or build and operate your own applications on infrastructure you control."
    )
  );
  addLinks(hero, [
    {
      label: "Explore Opoint",
      href: "https://opoint.otya.site/",
      className: "primary-link",
      external: true
    },
    {
      label: "Explore Otya Engine",
      href: "#engine",
      className: "secondary-link"
    }
  ]);

  const products = section(
    "products",
    "PRODUCTS",
    "One Opoint platform. Two ways to use it.",
    "Opoint is one business application. The Android app and OWeb browser experience connect to the same versioned Opoint API and business rules. OWeb is also the official public website and web portal for the Otya ecosystem."
  );
  const productGrid = element("div", "card-grid");
  productGrid.append(
    card({
      eyebrow: "BUSINESS PLATFORM",
      title: config.productName || "Opoint",
      copy: "Manage business operations through the Opoint Android application or OWeb in a browser. The server remains authoritative for company access, inventory, transactions and financial records.",
      links: [
        {
          label: "Open Opoint Web",
          href: "https://opoint.otya.site/",
          className: "text-link",
          external: true
        }
      ],
      status: "Android and browser are clients of the same Opoint platform."
    }),
    card({
      eyebrow: "OFFICIAL WEB PORTAL",
      title: "OWeb",
      copy: "The public Otya website, product information, Engine downloads, developer resources and protected owner tools live in the OWeb web experience. Customer OWeb installations can connect to their own Opoint API.",
      links: [
        { label: "Read the OWeb project", href: "https://github.com/OtyaHQ/OWeb", external: true }
      ]
    })
  );
  products.append(productGrid);

  const engine = section(
    "engine",
    "OTYA ENGINE",
    "A headless Engine, distributed as software.",
    "Otya Engine does not need a separate hosted app. GitHub stores the source and, when published, the versioned release packages. Operators install the package on their own computer, local server or infrastructure."
  );
  const engineGrid = element("div", "card-grid");
  engineGrid.append(
    card({
      eyebrow: "SOURCE CODE",
      title: "Inspect and build",
      copy: "The Engine repository contains the Rust workspace, CLI, adapters, tests and architecture documentation. The current implementation is experimental; a complete product installer and offline Opoint profile are still being built.",
      links: [
        {
          label: "View Engine source",
          href: "https://github.com/OtyaHQ/Otya",
          className: "primary-link",
          external: true
        }
      ]
    }),
    (() => {
      const downloads = card({
        eyebrow: "PUBLIC RELEASES",
        title: "Download Engine packages",
        copy: "Release assets are distributed by GitHub. OWeb discovers and links to them; it does not host or run a shared Engine service.",
        links: [
          {
            label: "View GitHub Releases",
            href: "https://github.com/OtyaHQ/Otya/releases",
            className: "primary-link",
            external: true
          },
          {
            label: "Machine-readable Engine discovery",
            href: "/.well-known/otya-engine.json",
            className: "secondary-link"
          }
        ]
      });
      const releaseStatus = element("div", "release-status");
      downloads.append(releaseStatus);
      loadLatestEngineRelease(releaseStatus);
      return downloads;
    })()
  );
  engine.append(engineGrid);

  const developers = section(
    "developers",
    "BUILD ON OTYA",
    "Tools for developers and AI agents.",
    "Developers should be able to inspect the source, read stable contracts, discover release assets and use optional integrations without depending on an Otya-hosted runtime."
  );
  const developerGrid = element("div", "card-grid");
  developerGrid.append(
    card({
      eyebrow: "DEVELOPER RESOURCES",
      title: "SDKs, APIs and examples",
      copy: "Start with the Engine repository and its docs. Compatibility, platform support and provider capabilities must be checked against the exact release and distribution manifest.",
      links: [
        {
          label: "Engine documentation",
          href: "https://github.com/OtyaHQ/Otya/tree/main/docs",
          external: true
        },
        {
          label: "Otya developer hub",
          href: "https://github.com/OtyaHQ/OHub",
          external: true
        }
      ]
    }),
    card({
      eyebrow: "AI INTEGRATION",
      title: "MCP and tool access",
      copy: "MCP is planned as an optional integration. Engine operator tools and Opoint business tools will be separate, permission-scoped services. AI tools will use approved APIs, never direct database access or unrestricted provider credentials.",
      links: [
        {
          label: "MCP architecture",
          href: "https://github.com/OtyaHQ/Otya/blob/main/docs/MCP_ARCHITECTURE.md",
          external: true
        }
      ],
      status: "MCP servers are not yet published."
    })
  );
  developers.append(developerGrid);

  const consoleSection = section(
    "owner-console",
    "OWNER OPERATIONS",
    "Otya owner console",
    "The protected console is intended for authorized Otya operators to manage Otya-owned projects and provider connections, including the Otya Cloudflare account. It is not a customer-hosting dashboard and does not grant Opoint businesses access to Otya infrastructure."
  );
  const consolePanel = element("div", "console-panel");
  consolePanel.append(
    element("h3", "", "Protected access is not enabled in this static site build."),
    element(
      "p",
      "body-copy",
      "The console must be backed by a server-side control API with explicit owner authorization. Cloudflare tokens and other provider credentials must never be placed in browser JavaScript, public configuration or page source."
    ),
    element(
      "p",
      "status-note",
      "The current page does not perform Cloudflare account actions or authenticate console users."
    )
  );
  consoleSection.append(consolePanel);

  const footer = element("footer", "site-footer");
  footer.append(
    element("span", "", "Otya — software for independently operated systems."),
    link("Source code", "https://github.com/OtyaHQ/Otya", "footer-link", true)
  );

  main.append(hero, products, engine, developers, consoleSection);
  root.append(header, main, footer);
}

const root = document.getElementById("app");
if (!root) throw new Error("OWeb root element was not found.");

// Public pages must stay available even if optional customer workspace config is invalid.
let publicConfig = { productName: "Opoint", tagline: "" };
try {
  publicConfig = readPublicConfig();
} catch {
  // Keep the public Otya portal available; workspace-specific configuration is separate.
}
render(root, publicConfig);
