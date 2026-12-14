# OWeb

**OWeb is the authenticated browser workspace for Opoint.**

It is the browser client people use to access an Opoint business installation from computers and other browser-enabled devices. Opoint remains the business application and authority; OWeb does not create a second database, ledger or set of business rules.

## One product, separate clients

- **Opoint Android** is the native mobile client.
- **OWeb** is the browser client for the same Opoint installation and versioned API.
- A native Windows/macOS/Linux Opoint desktop application is a separate deliverable and is not included in this repository.

OWeb is not the public Otya corporate website, a website builder, a public marketing portal or a shared multi-customer SaaS. The corporate website remains on its current OEnd asset route. OHub is the public developer and partner documentation repository.

## Two deployment profiles

### Otya ecosystem profile — `otya_ecosystem`

This preserves the existing Otya-operated Opoint environment. Opoint currently uses its Cloudflare/D1 runtime with OEnd/OID service and session integration. Keep this profile intact until a separately tested migration is approved.

### Customer-owned profile — `customer_owned`

Each standalone customer company installs its own Opoint and OWeb distribution in infrastructure and data services it controls. Each company owns its host, domain, database, identity configuration, provider accounts, credentials, backups and operating costs. This is an isolated customer installation, not a shared database or tenant pool.

The standalone profile must work without a mandatory OEnd, Otya ID, GitHub, Firebase or Otya-hosted runtime dependency. Customer-local identity/session handling is the default; optional OIDC federation may be configured. Opoint remains responsible for company membership, branches, roles and all business authorization.

## Browser and session security

The intended flow is:

1. The browser opens the customer's or Otya's OWeb host over HTTPS.
2. Browser JavaScript calls same-origin OWeb routes only.
3. A server-side BFF validates a host-only Secure, HttpOnly session.
4. In the existing ecosystem profile, the BFF uses the approved OEnd/OID boundary and private service binding.
5. In the customer-owned profile, the BFF connects to that customer's Opoint API and local identity/session authority.
6. Opoint enforces active company membership, branch scope, role and action permissions for every protected operation.

OWeb must never connect directly to the business database or payment providers. It must not store access/refresh tokens in localStorage, IndexedDB or public configuration. No Cloudflare, database, email, SMS or payment-provider credentials belong in browser code.

## Configuration

Edit `oweb.config.js`. It is public presentation/profile metadata only.

Existing Otya ecosystem profile:

```js
window.OWEB_CONFIG = Object.freeze({
  deploymentProfile: "otya_ecosystem",
  productName: "Opoint",
  tagline: "The Opoint browser workspace."
});
```

Customer-owned standalone profile:

```js
window.OWEB_CONFIG = Object.freeze({
  deploymentProfile: "customer_owned",
  productName: "Opoint",
  tagline: "Your business workspace."
});
```

Do not place API tokens, database connection strings, session identifiers, service-account keys or provider secrets in this file. Provider and API routing configuration belongs in the protected server-side BFF/Engine configuration, not the browser bundle.

## Local development

Requirements: Node.js 22 or newer.

```sh
npm run check
npm test
npm run build
python3 -m http.server 4173 -d dist
```

Open `http://localhost:4173`. The current starter is a static workspace shell. It does not deploy infrastructure or make business API requests.

## Current implementation truth

The repository currently implements:
- a responsive Opoint browser-workspace shell;
- explicit Otya ecosystem and customer-owned deployment profiles;
- public configuration validation limited to display/profile metadata;
- strict browser security headers and static package checks;
- CI syntax, test and build verification.

It does **not** yet implement:
- live Opoint API requests or production business screens;
- browser sign-in, server-side BFF, session rotation, CSRF/Origin checks, logout or revocation;
- customer installation/provisioning, signed distribution packages or database migration tooling;
- the separate Otya operator console or customer Engine management console;
- Opoint relational database adapters for standalone PostgreSQL.

No credential or payment provider is connected by the static starter. A status label or configured profile is not evidence of a live integration.


On GitHub Actions, each successful static build also creates an unsigned preview archive named `oweb-static-preview-<commit-sha>` with seven-day retention. It is a short-lived review artifact, not a signed production release or customer installer.
