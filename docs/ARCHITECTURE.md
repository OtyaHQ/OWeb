# OWeb deployment and session architecture

**Status:** initial static shell only; authenticated product functionality is not yet implemented.

## Product role

OWeb has two explicit deployment profiles in one codebase:

- `otya_portal`: Otya's public website and ecosystem/product portal.
- `opoint_workspace`: the internal browser workspace for authorized Otya staff using the private Opoint business system.

OHub is the separate public developer and partner documentation repository. Opoint is a private internal Otya business platform, not a public SaaS or currently approved customer-installed product. External customer provisioning, customer-owned Opoint installations and third-party hosting are future proposals only; do not present them as available.

OWeb is not a second business backend, ledger or database. Opoint remains authoritative for business rules, memberships, branches, financial records and audit history. OWeb owns the browser-facing presentation and must delegate protected operations to the reviewed server-side session/API boundary.

## Deployment boundary

The public portal may be served publicly and must not expose private Opoint data, staff functionality, operator credentials or privileged account operations.

The `opoint_workspace` profile is restricted to authorized Otya staff. It must use the approved OEnd/OID identity/session boundary and the internal Opoint API. Public browser configuration may contain an internal API base URL, but that value is not authorization and must not contain tokens, passwords, database credentials or signing material.

The current package is static HTML/CSS/JavaScript with no third-party runtime dependencies. It can be served by a controlled static host. The build does not create or deploy cloud resources and makes no database or provider connection.

## Authentication and API boundary

OWeb must not create its own parallel business identity or connect directly to the Opoint database.

The intended internal browser flow is:

1. An authorized Otya staff member opens the internal OWeb workspace over HTTPS.
2. The browser calls a same-origin OWeb server route/BFF.
3. The BFF validates the host-only Secure, HttpOnly session issued through the OEnd/OID identity boundary, with exact Origin and CSRF protections.
4. Opoint verifies the authenticated user's active company membership, branch scope and role on every protected request.
5. Opoint executes the business operation and returns only the response permitted for that staff member.

Do not store access/refresh tokens, provider secrets, database credentials or service-account keys in localStorage, IndexedDB or public configuration. Avoid direct cross-origin browser-to-database or browser-to-provider paths.

The current static shell validates a public `opointApiBaseUrl` value but deliberately makes no network calls. The live session protocol, API version and service-binding route must be agreed with OEnd, OID and Opoint before implementation.

## One canonical browser workspace

The Opoint repository contains an existing dashboard/server-session implementation in a separate review branch. OWeb is the approved direction for the canonical browser client. Before enabling live browser operations, review and either port/reuse the needed BFF/session components or explicitly retire duplicate UI routes. Do not release two competing browser workspaces with different session or authorization rules.

The Opoint Android application remains a separate native client of the same Opoint API. A native Windows/macOS/Linux application is a separate deliverable and must not be described as complete.

## Current files

- `index.html`: accessible static portal/workspace entry point.
- `oweb.config.js`: public, non-secret profile and display configuration.
- `src/config.js`: profile and URL validation.
- `src/main.js`: browser bootstrap screen; no authenticated business API request yet.
- `src/styles.css`: responsive visual shell.
- `scripts/build.mjs`: deterministic static package builder.
- `tests/config.test.mjs`: public configuration validation.
- `tests/product-boundary.test.mjs`: guards the internal-only Opoint product boundary.
- `.github/workflows/verify.yml`: syntax, tests and static build verification.

## Remaining release gates

- Versioned Opoint browser API contract and compatibility negotiation.
- OWeb same-origin BFF/session bridge, rotation, expiry, logout, revocation, CSRF and Origin tests.
- Opoint company-membership, branch-scope and role-denial tests for every protected operation.
- Actual internal workspace screens and staff user-journey acceptance tests.
- Separate, approved Otya operator-console authentication and audit boundary.
- One canonical browser UI/session implementation; no competing dashboard.
- Production deployment and rollback acceptance.

Passing static shell checks does not make OWeb a production-ready internal Opoint browser workspace.
