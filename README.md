# OWeb

**The Otya web portal and the Opoint browser client.**

OWeb is one web codebase with two explicit deployment profiles. It is both the official public web entry point for the Otya ecosystem and the browser client for the Opoint business system.

## One Opoint product: Android and web

Opoint is one business-management application and backend authority. It has two primary clients:
- **Opoint Android** — the Android application for business owners and staff.
- **OWeb browser workspace** — the browser client for the same Opoint installation, API, companies, branches, permissions, financial records and business rules.

OWeb is not a second business backend, a second ledger or a new customer database. It must call versioned, authorized Opoint API endpoints and must never connect directly to the primary Opoint database. A future native Windows/macOS/Linux Opoint application remains a separate deliverable; OWeb is the browser client, not that executable.

## OWeb deployment profiles

### `otya_portal`

This is the Otya-operated public web portal. It is intended to provide:
- the official Otya public website and ecosystem/product information;
- Opoint product information;
- Engine documentation, downloads and developer onboarding;
- a private entry point for the Otya operator console.

Otya may host this deployment using infrastructure it owns, including its Cloudflare account. Otya Cloudflare credentials stay in protected server-side/CI storage. They are never included in browser JavaScript or public configuration.

### `opoint_workspace`

This is a separate deployment of the same web codebase for one customer Opoint installation. The customer owns the host, domain, Opoint API, database, identity configuration, provider accounts, secrets and billing.

OWeb must not share sessions, data, credentials or company context between customers. The browser uses the customer's reviewed same-origin/BFF session boundary. The public config contains only non-secret settings such as the Opoint API URL.

## Developer and operator areas

The Otya public portal includes separate areas for developer resources and the Otya operator-console entry. These areas are not yet complete authenticated services:
- The developer area currently links to public source and project material. Developer identity, app registration, publishing and account management still need implementation.
- The operator-console area describes the Otya-owned infrastructure boundary. Real sign-in, roles, server-side Cloudflare account management and audit controls must exist before it can operate resources.
- Customer Engine administration belongs to that customer's local/customer-hosted Engine control plane, not a shared Otya customer console.

A customer choosing Cloudflare connects their own account using their own Engine installation and credentials. The Otya Cloudflare account is never the customer's default deployment target.

## Configuration

Edit `oweb.config.js`. It is public browser configuration only.

Otya official portal:

```js
window.OWEB_CONFIG = Object.freeze({
  siteMode: "otya_portal",
  productName: "Otya",
  tagline: "Independent software. Your infrastructure. Your control.",
  opointApiBaseUrl: ""
});
```

Customer Opoint browser workspace:

```js
window.OWEB_CONFIG = Object.freeze({
  siteMode: "opoint_workspace",
  productName: "Opoint",
  tagline: "Use your Opoint business workspace from a browser.",
  opointApiBaseUrl: "https://customer-api.example.com/v1/opoint"
});
```

The URL is public metadata. Its presence does not prove reachability, API compatibility or authentication. Do not add database credentials, payment secrets, Cloudflare API tokens, session tokens, private signing keys or service-account credentials.

## Local development

Requirements: Node.js 22 or newer.

```sh
npm run check
npm test
npm run build
python3 -m http.server 4173 -d dist
```

Open `http://localhost:4173`. The build is static and does not create or deploy any cloud resources.

## Current implementation truth

The current source implements:
- responsive Otya public portal pages for products, Engine, developer resources and operator-console boundary information;
- an Opoint workspace-mode landing page with safe public API configuration validation;
- explicit `otya_portal` and `opoint_workspace` modes;
- public config checks that reject non-HTTPS remote API URLs, URL credentials, query strings and fragments;
- a dependency-free static build, tests and CI verification.

It does **not** yet implement:
- live Opoint API requests or real business workspace screens;
- browser sign-in, session/BFF, cookie rotation, CSRF/origin checks or logout/revocation;
- developer account management, app registration or package publishing;
- the Otya operator-console backend, Cloudflare OAuth/account management or audit service;
- customer provisioning, database migrations, Engine installation or customer hosting.

Do not present a configuration field or a static status message as a verified live provider connection. Do not put privileged credentials in this repository or its public build output.


## Engine downloads and AI discovery

The public Otya portal also publishes the machine-readable Engine discovery descriptor at /.well-known/otya-engine.json. It queries GitHub Releases for actual published assets and links to their browser_download_url values; it does not invent an Engine download or host customer workloads.
