# OWeb and Opoint browser workspace

OWeb is the authenticated browser client for Opoint. It is not the public corporate website and is not a second business backend.

## Deployment profiles

| Profile | Opoint API/session authority | Hosting and data ownership |
|---|---|---|
| `otya_ecosystem` | Existing OEnd/OID gateway and Opoint API | Otya-operated current Cloudflare/D1 environment; preserve current resources |
| `customer_owned` | Customer-local Opoint API and local identity/session by default; optional OIDC | Customer-owned host, domain, database, provider accounts and backups |

The standalone profile installs a separate copy for each customer company. It is not a shared cross-customer tenant pool. Opoint remains responsible for business rules, membership, branch permissions, financial records and audit history.

## Product boundaries

- OWeb: browser UI and same-origin BFF/session boundary.
- Opoint: business API, authorization, data persistence, financial invariants and provider execution.
- Opoint Android: native mobile client for the same Opoint installation.
- OEnd/OID: shared gateway and identity for the existing Otya ecosystem profile; not a mandatory dependency for standalone installations.
- OHub: public developer and partner documentation.
- Otya corporate website: stays on the current OEnd asset route.
- Otya operator console and customer Engine console: separate management/security domains, not the Opoint user workspace.

## Authentication and provider boundaries

OWeb browser code calls same-origin routes only. The BFF handles session validation and calls either OEnd/OID (existing profile) or the customer's local Opoint API/session authority (standalone profile). Opoint enforces company membership, branch and role permissions for every protected action.

No customer Cloudflare credentials, database URL, provider token, password or service-account key is stored in public config or browser storage. The static starter does not make live API requests and does not accept credentials.

## Current state

This starter implements a static shell and deployment-profile validation only. Login, BFF/session security, business screens, provider integration, customer provisioning, signed artifacts, database adapters and restore acceptance remain release gates.
