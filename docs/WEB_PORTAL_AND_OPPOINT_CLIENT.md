# OWeb portal and Opoint browser-client architecture

## One codebase, two deployment profiles

OWeb builds two different web deployments from the same source:

1. `otya_portal` is the official Otya web portal. It contains public pages for Otya, Opoint, Otya Engine, developer resources and the operator-console entry.
2. `opoint_workspace` is the internal browser client for Otya's private Opoint installation. It connects only to the approved Otya Opoint API and OEnd/OID browser-session boundary.

This is a web packaging boundary, not a second Opoint business product. Opoint Android and OWeb browser are two clients of the same Opoint business API and authority.

## Site responsibilities

| Area | Intended function | State in this starter |
|---|---|---|
| Otya public site | Official project and product information | Responsive public shell |
| Opoint product pages | Explain Android and browser clients | Starter content |
| Engine page | Explain headless install and link to GitHub packages | Source link; release pipeline still experimental |
| Developer portal | Documentation, SDKs, examples, apps and downloads | Public source links only; no developer accounts yet |
| Otya operator console | Manage Otya-owned services and Cloudflare account | Informational entry only; no authenticated backend |
| Opoint workspace | Customer's browser business client | Profile/config checks only; no live login or business screens |

## Identity and provider boundaries

Otya public visitors do not become Opoint company users. Opoint staff sessions use the OID identity authority, while Opoint independently enforces its internal company, branch and role permissions. Developer identities belong to a future developer service. Otya operator access is a private Otya identity and role boundary.

Those identities must not share browser cookies or privileges by default, even though the public portal and browser client share source components.

Otya's Cloudflare account may host the official Otya portal and Otya-owned services. Its credentials remain server-side or in protected CI storage. OWeb's browser bundle never receives a Cloudflare API token.

External customer-hosted Opoint installations are not part of the current approved product scope. Do not connect third-party Cloudflare accounts or offer customer provisioning through this portal until a separate owner-approved distribution decision and security design exist.

## Public configuration

`oweb.config.js` is public and accepts:
- `siteMode`: `otya_portal` or `opoint_workspace`;
- `productName` and `tagline`: public text;
- `opointApiBaseUrl`: public HTTPS URL or localhost HTTP for development.

The configuration validator does not perform network checks. A configured URL is not a verified API or provider connection. No credentials, API tokens, passwords, private keys or session secrets belong in the file.

## Remaining security work

Before OWeb can handle live Otya staff sessions, implement and test:
- Opoint API compatibility negotiation;
- same-origin/BFF server-side session bridge;
- host-only Secure/HttpOnly cookies and a reviewed SameSite policy;
- CSRF and Origin checks;
- login, logout, expiry, rotation and revocation;
- company membership, branch scope and role enforcement in Opoint on every operation;
- denial tests proving users cannot access another company, branch or work-area's data.

Before the Otya console can manage Cloudflare:
- separate Otya operator authentication and roles;
- server-side OAuth or protected token flow;
- least-privilege scopes and explicit account selection;
- audit records and redaction;
- customer/provider operations never run with Otya's account credentials.

The present OWeb static shell does none of these privileged operations.
