# Architecture

- The app is a private owner-only workspace: `private_owners` identifies the single authorised account, and company selection is mandatory before dashboard access so business records remain isolated.
- Permanent company profiles live in `public.companies`; business rows link through `company_id`, and invoices, quotes, and letterheads also keep a company snapshot so historical documents retain their original details.
- `useProfile` exposes the selected company in the legacy profile shape so existing templates, PDF generation, and email delivery can be reused without redesign.
- Platform subscriptions, advertisements, usage quotas, and upgrade gates are disabled; customer payment and banking details on documents remain supported.
- Z Boyz vehicle details are stored in `vehicle_info` on invoices/quotes and rendered by appending `addressWithVehicle()` text to the client address, so every template, PDF and email shows it without per-template changes.
