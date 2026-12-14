# OWeb browser workspace architecture

**Status:** initial static shell only; authentication, the BFF and live Opoint business functions are not implemented.

## Product role

OWeb is the authenticated browser client for Opoint. It is installed alongside an Opoint business application and provides its browser experience on computers and other browser-enabled devices. Opoint remains the business application and authority for identity-to-company membership, branch permissions, inventory, sales, balances, financial journals, provider actions and audit history.

OWeb is not the public Otya corporate website, a website builder, a separate business backend, a database or a shared multi-customer SaaS. The public Otya corporate website stays on the existing OEnd asset route. OHub remains the public developer and partner documentation surface. A native desktop application is separate from OWeb and Android.

## Two supported target profiles

### Existing Otya ecosystem profile (`otya_ecosystem`)

The current Otya-operated Opoint environment uses the existing Opoint Cloudflare Worker/D1 profile with OEnd/OID identity and gateway integration. OWeb must preserve compatibility with the versioned Opoint API and the host-specific same-origin BFF. Do not rename, re-home or migrate production Workers, databases, domains or identity dependencies as part of the standalone distribution work.

### Customer-owned standalone profile (`customer_owned`)

Each standalone customer company installs its own Opoint and OWeb distribution into infrastructure and data services it controls. It owns the domain, host, database, identity issuer, provider accounts, secrets, backups and billing. The standard boundary is one isolated Opoint installation per customer company with that company's branches inside it. There is no shared cross-customer Opoint database.

The customer-owned installation must operate without mandatory OEnd, Otya ID or Otya-hosted services. Customer-local identity/session handling is the default; optional OIDC federation may be configured. The customer-selected, supported business database is the system of record. D1 remains the current ecosystem adapter and one optional future standalone adapter; customer-managed PostgreSQL is the first planned standalone server adapter.

OWeb connects only to its associated Opoint API and session boundary. It never connects directly to the business database or shared customer pool.

## Authentication and API boundary

Browser JavaScript must call same-origin OWeb routes only. It must not call product Workers, database endpoints or payment providers directly.

The intended flow is:

1. The browser opens the installation's OWeb URL over HTTPS.
2. OWeb's server-side BFF validates a host-only Secure, HttpOnly session.
3. The BFF validates exact Origin and CSRF protections and enforces expiry, rotation, logout and revocation.
4. For the Otya ecosystem profile, the BFF uses OEnd/OID and the approved private service-binding boundary.
5. For standalone customer installations, the BFF uses that customer's Opoint API and local identity/session authority.
6. Opoint verifies active company membership, branch scope and role on every protected read or write.

Do not store access/refresh tokens, provider secrets, database credentials or service-account keys in localStorage, IndexedDB or public configuration. Provider credentials and database connection details belong in the customer's protected Engine/secret manager or Otya's protected server-side configuration for the ecosystem profile.

## Identity domains

Opoint staff identity and company authorization, Otya operator access, customer Engine administration and developer accounts are separate security domains. They must not share browser cookies or privilege by default.

The Otya operator console administers only Otya-owned services. A customer's Engine management console is local or customer-hosted and manages only that customer's installation. Both are separate from the Opoint business workspace. The public corporate website and OHub developer documentation are also separate surfaces.

## Current files

- `index.html`: accessible browser-workspace entry point.
- `oweb.config.js`: public display/deployment-profile metadata only.
- `src/config.js`: profile and display validation.
- `src/main.js`: static Opoint workspace shell; no API request yet.
- `src/styles.css`: responsive layout.
- `scripts/build.mjs`: deterministic static package builder.
- `tests/config.test.mjs`: public profile validation.
- `tests/product-boundary.test.mjs`: deployment/product separation contract.
- `.github/workflows/verify.yml`: syntax, tests and static build verification.

## Release gates

Before OWeb handles live users, implement and verify:
- versioned Opoint browser API compatibility negotiation;
- same-origin server-side BFF in both deployment profiles;
- Secure/HttpOnly host-only cookies and a reviewed SameSite policy;
- CSRF, exact Origin, expiry, rotation, logout and revocation;
- Opoint company-membership, branch-scope and role checks on every operation;
- access-denial and isolation tests for cross-company/cross-branch data;
- actual business screens and complete user-journey acceptance;
- signed packages, update lifecycle, compatibility checks and rollback for customer-owned releases;
- disposable customer-owned end-to-end deployment and backup/restore rehearsal.

Passing the static shell checks does not make OWeb a production-ready business workspace.
