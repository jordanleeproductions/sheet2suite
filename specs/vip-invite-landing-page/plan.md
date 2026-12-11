# Technical Plan: Exclusive VIP Invite Landing Page

## Architecture Overview

- **Public Metadata API (`GET /api/invite/[code]`):** Rate-limited lookup against `LocalLicensingDb.getLicenseByKeyAsync()` returning sanitized display metadata only.
- **Dynamic Invite Route (`/invite/[code]`):** Server Component wrapper for clean OpenGraph/link previews + Client Component rendering personalized hero, interactive mini-previews, and claim CTA.
- **Activation Bypass (`/activate?orderId=...&invite=1`):** Auto-verifies active VIP invite keys on mount and transitions straight to Step 1 (Google OAuth & Drive) with VIP Gift Pass copy.
- **Subdomain Compatibility (`src/proxy.ts`):** Pass-through `/invite` across all Sheet2Suite subdomains.

## Target Files

### Modified Files
- `src/lib/db/firestoreDb.ts` — Add optional `recipientName`, `inviteMessage`, `invitedBy` to `LicenseDocument`.
- `src/types/licensing.ts` — Add optional invite metadata fields to `Sheet2SuiteLicense`.
- `src/lib/db/licensingDb.ts` — Persist optional invite metadata fields in `saveLicenseAsync()`.
- `src/app/api/admin/generate-license/route.ts` — Accept invite metadata fields and return `inviteUrl`.
- `src/proxy.ts` — Pass through `/invite` routes across subdomains.
- `src/app/activate/page.tsx` — Detect `?invite=1`, auto-verify active VIP invite, skip Step 0, show VIP Gift Pass copy.
- `src/components/admin/AdminGenerateKeyModal.tsx` — Add VIP Friend Invite preset, optional personalization fields, and Copy Invite Link action.
- `docs/platform/activation_pipeline.md` — Document VIP invite bypass flow.
- `docs/platform/licensing_and_security.md` — Document invite metadata schema and public `/api/invite/[code]` privacy guarantees.

### New Files
- `src/app/api/invite/[code]/route.ts` — Sanitized, rate-limited invite lookup endpoint.
- `src/app/invite/[code]/page.tsx` — Dynamic invite page with OpenGraph metadata.
- `src/components/invite/InviteLandingClient.tsx` — Personalized invite hero, edge-case states, and claim CTA.
- `src/components/invite/InteractiveFeatureShowcase.tsx` — Interactive Budget, Seating Chart, and Guest RSVP mini-previews.
