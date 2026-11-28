# Security baseline
- HttpOnly, SameSite=Strict sessions; Secure in production.
- CSRF token required for authenticated mutations.
- Same-origin write enforcement.
- Role hierarchy and server-side authorization.
- CSP, HSTS in production, frame denial and no-store API responses.
- Scrypt password hashing.
- Bounded request bodies and rate limiting.
- Immutable-style append audit records for sensitive state changes.

For institutional production scale, move session/user/registry adapters to managed PostgreSQL/Redis and centralized immutable audit storage.
