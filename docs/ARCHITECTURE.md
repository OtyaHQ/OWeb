# OWeb browser workspace architecture

**Status:** initial static shell only; authenticated product functionality is not yet implemented.

## Product role

OWeb is the browser-based workspace for people using Opoint from computers and browser-enabled devices. It is the web client of a customer's Opoint installation. It is not a public marketing-site builder, a separate business backend or a native desktop application.

Opoint remains the single authority for business rules, identity-to-company membership, branch permissions, inventory, transactions, balances, financial journals and audit history. OWeb presents the browser interface and delegates protected operations to the matching Opoint API.

## Deployment boundary

Each customer company installs OWeb for its own Opoint environment. The customer controls the web host, domain, Opoint API endpoint, database and identity configuration. The OWeb package contains only public presentation/configuration values.

The current first package is static HTML/CSS/JavaScript with no third-party runtime dependencies. It can be served by a customer-owned web server. The build does not deploy infrastructure or connect to a database.

## Authentication and API boundary

OWeb must not implement its own parallel business identity or connect directly to the database.

The intended browser flow is:
1. The browser opens the customer's OWeb URL over HTTPS.
2. OWeb uses the customer's secure server-side session/BFF boundary.
3. The BFF establishes a host-only Secure, HttpOnly session with CSRF and exact Origin protections.
4. The BFF/API verifies the authenticated person and Opoint company membership on every protected request.
5. Opoint performs authorization and business operations, then returns only the response allowed for that user and branch.

Do not store access/refresh tokens, provider secrets, database credentials or service-account keys in localStorage, IndexedDB or public configuration. Avoid a direct cross-origin browser-to-database path.

The current starter reads and validates a public `opointApiBaseUrl` value but deliberately makes no network calls. The live session protocol and API version must be agreed with Opoint/OEnd before implementation.

## Relationship to the existing Flutter Web target

The Opoint repository already contains a Flutter Android/Web client. Android authentication and membership loading exist in that client foundation; Web sign-in is deliberately blocked pending secure host-only browser session support.

Before full OWeb features are built, decide whether OWeb becomes the canonical browser client or whether the Flutter Web feature layer is extracted/reused. There must be one authoritative browser session and API contract, not two competing implementations.

## Current files

- `index.html`: accessible static entry point.
- `oweb.config.js`: public, non-secret customer configuration.
- `src/config.js`: URL and display-value validation.
- `src/main.js`: browser-workspace bootstrap screen; no API request yet.
- `src/styles.css`: responsive visual shell.
- `scripts/build.mjs`: deterministic static package builder.
- `tests/config.test.mjs`: public configuration tests.
- `.github/workflows/verify.yml`: syntax, tests and static build verification.

## Remaining release gates

- Versioned Opoint browser API contract.
- Secure customer-hosted BFF/session bridge and CSRF/origin/logout/revocation tests.
- API version compatibility checks.
- Actual workspace screens and user journey acceptance tests.
- Customer-specific package signing, installation/update lifecycle and rollback.
- End-to-end tests against a disposable customer-owned Opoint installation.

Passing the static shell checks does not make OWeb a production-ready Opoint web client.
