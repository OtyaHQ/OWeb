# OWeb

**The official Otya website and the browser experience for the Opoint platform.**

OWeb is the web surface of one connected Otya ecosystem. It serves two related audiences:

1. **Public Otya website and developer portal** — product information, documentation, Engine source and release discovery, and entry points for approved developer resources.
2. **Opoint browser client** — the browser interface for the same Opoint platform used by the Opoint Android application.

Opoint is one product with two primary clients: Android and OWeb. Both use the same versioned Opoint API, identity and business rules. OWeb does not create a second business database or a second implementation of Opoint's financial logic.

## Web entry points

The intended Otya-owned deployment uses:

- `https://otya.site` — public Otya website and developer portal.
- `https://opoint.otya.site` — Opoint browser workspace.
- A protected owner-console area — for authorized Otya operators only; the route and server-side authorization bridge are not enabled in this static starter.

The same OWeb codebase may be deployed with host-specific configuration. The public website, Opoint workspace and owner console must remain separate authorization surfaces even when they share a design system or deployment pipeline.

## Ownership and Cloudflare boundary

The official Otya website and owner console use the Otya owner's Cloudflare account. This is an owner-operated Otya deployment, not a shared hosting service for Opoint customers.

An Opoint customer must not need access to the Otya Cloudflare account. A customer-owned Opoint deployment has its own API/runtime, database, identity configuration, secrets, domain, provider accounts, backups and release lifecycle. Otya software is distributed; customer workloads are operated by the customer or by a specifically authorized deployment operator.

The future owner console must call a server-side control API. Cloudflare credentials and provider tokens must never appear in browser JavaScript, public configuration, local storage or page source. Customer company roles must never grant Otya owner permissions.

## Opoint client boundary

- Opoint Android: mobile client for the Opoint platform.
- OWeb: browser client for the same Opoint platform.
- Opoint API/domain layer: authoritative business and financial logic, access control, audit and data access.

Both clients call the same versioned API. Neither client connects directly to a database. OWeb must use a secure server-side browser session/BFF boundary with host-only HttpOnly cookies, CSRF and origin protections, expiry, logout and revocation. Do not enable browser sign-in until that contract is implemented and tested with OEnd/OID.

A customer can deploy its own OWeb browser client beside its Opoint API. That installation can be reached over the customer's LAN for supported local-retail operation; OWeb does not require the Otya public website to be online for a local Opoint service to operate.

## Engine discovery and downloads

Otya Engine is headless and does not need a hosted application. Its source and future binary release packages are distributed by the public [Otya Engine GitHub repository](https://github.com/OtyaHQ/Otya) and [GitHub Releases](https://github.com/OtyaHQ/Otya/releases).

OWeb provides a discoverable download link and a machine-readable descriptor at `/.well-known/otya-engine.json`. Release metadata comes from GitHub; the Engine runs only where an operator installs it. There are currently no public binary releases, so OWeb must not present an installable release as already available.

The static public configuration file `oweb.config.js` is not a secrets store. It may contain public product names and API base URLs only.

## Developer and MCP boundary

The developer portal exposes public source, release and documentation information. MCP is an optional integration direction, not a required runtime dependency. Engine operator MCP and Opoint business MCP are separate services with separate credentials, scopes and audit trails. Opoint MCP must call the Opoint API and may not bypass company/branch permissions or access the database directly.

See the [Engine MCP architecture](https://github.com/OtyaHQ/Otya/blob/main/docs/MCP_ARCHITECTURE.md).

## Repository status

This repository now provides a responsive public Otya portal shell, a link to the Opoint browser workspace, release discovery metadata and a static build. It does **not** yet implement:
- Opoint browser login or live business workflows;
- the secure OWeb-to-Opoint session BFF;
- the authenticated owner console or Cloudflare OAuth/control API;
- developer API-key issuance or app registration;
- an Otya Engine binary release or installer.

Those features require their own backend contracts, authorization tests and release gates. A static page must not simulate them as if they were live.

## Local development

Requirements: Node.js 22 or newer.

```sh
npm test
npm run build
python3 -m http.server 4173 -d dist
```

Then open `http://localhost:4173`.

The build is static and does not create, deploy or modify Cloudflare resources.
