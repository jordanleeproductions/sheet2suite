# Implementation Tasks: Exclusive VIP Invite Landing Page

- [x] Extend `LicenseDocument`, `Sheet2SuiteLicense`, and `LocalLicensingDb.saveLicenseAsync` with optional `recipientName`, `inviteMessage`, and `invitedBy` fields.
- [x] Create `GET /api/invite/[code]` with rate limiting and strict non-PII response contract.
- [x] Update `POST /api/admin/generate-license` to persist invite metadata and return `inviteUrl`.
- [x] Update `src/proxy.ts` to pass through `/invite` routes across subdomains.
- [x] Build `InteractiveFeatureShowcase.tsx` (interactive Budget, Seating Chart, and Guest RSVP mini-previews).
- [x] Build `InviteLandingClient.tsx` and `src/app/invite/[code]/page.tsx` with OpenGraph metadata and graceful edge-case states.
- [x] Update `src/app/activate/page.tsx` to auto-verify `?invite=1` links, skip Step 0 (Etsy form), and render VIP Gift Pass copy.
- [x] Enhance `AdminGenerateKeyModal.tsx` with VIP Friend Invite preset, personalization inputs, and Copy Invite Link button.
- [x] Synchronize `docs/platform/activation_pipeline.md` and `docs/platform/licensing_and_security.md`.
- [x] Validate specs (`npm run spec:validate`), bump minor version (`npm run bump:minor`), sync `src/lib/releaseNotes.ts`, and verify `npm run build` + `npm run lint`.
