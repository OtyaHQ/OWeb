# OWeb

**The companion website for Opoint.**

OWeb is the browser-based website distribution for a business that already operates an Opoint installation. It is built to be installed and operated in that customer's own infrastructure. Otya provides the website software; Otya does not host the customer's website, business database or application by default.

## Product boundary

- **Opoint** is the business application and authority for business rules, users/memberships, branches, inventory, transactions and financial records.
- **OWeb** is the companion browser website. It uses the matching, versioned Opoint API.
- **Otya Engine** is the application platform/runtime and packaging foundation that both distributions are intended to use.
- A native Opoint computer/desktop client is a separate product deliverable. OWeb is not a desktop installer.

OWeb must never connect directly to Opoint's primary database or bypass Opoint authorization. It must not duplicate financial logic or treat browser-supplied roles, balances or transaction status as authoritative.

## Customer-owned installation

Each customer company receives its own OWeb installation connected to its own Opoint installation. The customer controls the host, domain, TLS, database, identity configuration, provider accounts and billing.

The browser package contains public presentation configuration only. It must never contain database credentials, payment provider secrets, private API tokens, signing keys or service-account credentials. Authenticated business operations go through Opoint's server-side API and session boundary.

## Repository status

This repository was empty at bootstrap. The initial commit establishes a static, dependency-free website shell, public configuration validation and a build/test workflow. It does not yet implement the full customer website, authentication/session bridge, Opoint web API integration, commerce workflows or a signed Otya distribution installer.

## Local development

Requirements: Node.js 22 or newer.

```sh
npm test
npm run build
python3 -m http.server 4173 -d dist
```

Then open `http://localhost:4173`.

The static build can be served by a customer-controlled web server or static hosting service. The build command does not deploy or create any cloud resources.

## Configuration

Edit `oweb.config.js`. The file is public and is copied into the website package. It may contain display names and public URLs only.

- `businessName`: customer-visible business name.
- `tagline`: public tagline.
- `opointWorkspaceUrl`: URL where the customer's Opoint workspace is installed.
- `opointApiBaseUrl`: public origin/base path for the future Opoint website API integration. Configuring it does not mean the API has been reached or authenticated.

Do not add secret values to this file or to any `VITE_*`/frontend build variable.

## Next milestones

1. Agree and implement Opoint's versioned public website API contract.
2. Add a secure same-origin/BFF session integration with the customer's Opoint identity boundary.
3. Build the actual customer site pages against that contract.
4. Add installation manifests, signed packages, host adapters, staged updates and recovery through Otya Engine.
