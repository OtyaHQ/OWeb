# OWeb

**The browser workspace for Opoint.**

OWeb is the website-based client people use to access their Opoint installation from a computer or other browser-enabled device. A customer opens the OWeb address in a browser; OWeb is not a native desktop installer and does not require a separate desktop executable.

## Product boundary

- **Opoint** is the business application and authority for business rules, memberships, branches, inventory, transactions, financial records and audit history.
- **OWeb** is the browser workspace for the customer's Opoint installation.
- **Otya Engine** is the portable application platform/runtime and packaging foundation that Opoint and OWeb are intended to use.
- The **Opoint Android application** is a separate mobile client.
- A native Windows/macOS/Linux Opoint desktop application is a separate deliverable from OWeb and must not be claimed as complete until its source, platform builds, installer, signing and release pipeline exist.

OWeb must use the matching, versioned Opoint API and the customer's secure browser-session boundary. It must never connect directly to Opoint's primary database, bypass Opoint authorization or duplicate financial logic. Opoint remains the server-side authority for every business and financial operation.

## Customer-owned installation

Each customer company receives its own Opoint and OWeb installation in infrastructure it controls. The customer owns the host, domain, database, identity configuration, provider accounts, secrets and billing. Otya provides the software and supported integration adapters; it does not host the customer's application or business database by default.

OWeb must work with that customer's Opoint installation, not a shared Otya customer pool. The browser package contains public configuration only. It must never contain database credentials, payment provider secrets, private API tokens, signing keys or service-account credentials.

## Relationship with the existing Flutter Web target

Opoint's repository already contains a Flutter Android/Web client. Android sign-in and membership loading are present in that client foundation; browser sign-in remains deliberately blocked until the OEnd/customer-hosted session BFF is complete and tested.

OWeb now has its own repository and initial static shell. Before full browser features are implemented, the team must decide whether OWeb becomes the dedicated browser implementation or whether selected Flutter Web components are reused/extracted. Do not maintain two competing browser workspaces or bypass the existing Opoint session security rules.

## Repository status

This repository was empty at bootstrap. The initial source now establishes a dependency-free, responsive browser-workspace shell, public configuration validation, a static build command and configuration tests. It does not yet implement login, session rotation, live Opoint data, business workflows or the signed Otya distribution installer.

## Local development

Requirements: Node.js 22 or newer.

```sh
npm test
npm run build
python3 -m http.server 4173 -d dist
```

Then open `http://localhost:4173`.

The static build can be served by a customer-controlled host. The build command does not deploy or create cloud resources. On GitHub Actions, CI also creates an unsigned preview archive named `oweb-static-preview-<commit-sha>` for short-term review (seven-day retention). It is a build artifact, not a signed production release.

## Configuration

Edit `oweb.config.js`. It is public website configuration copied into the static package.

- `productName`: browser workspace title.
- `tagline`: public explanatory text.
- `opointApiBaseUrl`: the public base URL of the matching customer Opoint API. This is not a secret. Configuring it does not mean the endpoint has been contacted or authenticated.

Do not add passwords, database credentials, provider secrets, session tokens or service credentials to this file or any browser bundle.

## Next milestones

1. Agree the Opoint browser API version and session/BFF boundary with Opoint and OEnd.
2. Decide whether to extract/reuse the existing Flutter Web client or make OWeb the canonical browser client.
3. Implement secure browser login, HttpOnly host-only cookies, CSRF/origin checks, expiry, logout and revocation.
4. Build OWeb workspace screens against authorized Opoint API endpoints.
5. Add OWeb distribution metadata, package signatures, customer-host install instructions, staged updates and recovery.
