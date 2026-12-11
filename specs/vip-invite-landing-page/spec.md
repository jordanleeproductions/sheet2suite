# Feature Specification: Exclusive VIP Invite Landing Page (`/invite/[code]`)

**Feature ID:** `FEAT-VIP-INVITE`
**Status:** Approved
**Target Product:** Sheet2Vow (Sheet2Suite Platform)

## Overview

Provide a dedicated, warm, shareable VIP invite landing page (`/invite/[code]`) for friends, family, and VIP recipients gifted a complimentary Sheet2Vow Pro license. Instead of landing on the Etsy receipt verification form (`/activate`), invited couples see a personalized gift greeting, interactive mini-previews of Sheet2Vow's flagship features, an optional link to the full interactive demo (`/vow?demo=true`), and a 1-click **"Claim Your Free Workspace"** button that bypasses Step 0 (Etsy verification) and takes them straight to Google Drive connection and wedding setup.

## Acceptance Criteria

1. **Personalized VIP Landing Page (`/invite/[code]`):**
   - Validates the license key on load via `GET /api/invite/[code]` (rate-limited, returning strictly non-sensitive display metadata without exposing emails or internal workspace IDs).
   - Displays personalized couple name (`recipientName`), personal gift message (`inviteMessage`), and sender name (`invitedBy`) when configured on the license document, with warm defaults otherwise.
   - Displays graceful states for `used` (already claimed, with direct link to `/vow`) and `not_found` / `revoked` / `expired` (with link to `/vow?demo=true`).
2. **Interactive Feature Showcase:**
   - Includes 3 live, interactive mini-previews (Budget & Payment Tracker, Visual Seating Chart, Guest List & RSVPs) plus clear highlights for Day-of Timeline / Vendor Share Portals and 100% private Google Drive ownership.
   - Includes a direct link to explore the full interactive demo (`/vow?demo=true&utm_source=vip_invite`).
3. **Frictionless Claim Flow (`/activate?orderId=[code]&invite=1`):**
   - Automatically validates the VIP invite code on mount and skips Step 0 (Etsy Order Verification), landing directly on Step 1 (Connect Google Drive) with VIP Gift Pass copy instead of Etsy receipt copy.
   - Preserves strict single-use invalidation upon workspace provisioning in `/api/workspaces`.
4. **Admin Key Generator Integration:**
   - `AdminGenerateKeyModal` supports a 1-click **VIP Friend Invite** preset (Pro tier, `SHEET2VOW`, single-use) plus optional fields for Couple Name, Personal Note, and From Name, and surfaces a 1-click **Copy Shareable Invite Link** button.
5. **Constitutional Compliance:**
   - Complies with all 7 articles of `specs/CONSTITUTION.md` (zero vendor lock-in, Monarch / Botanical Romance editorial typography & low-radius hairline discipline, $\ge 44\text{px}$–$48\text{px}$ mobile touch targets, zero-trust API rate limiting and PII isolation).

## Explicit Non-Goals

- Does not create a public self-serve free tier or bypass license entitlement checks in `/api/provision` or `/api/workspaces`.
- Does not expose any purchaser email, redeemer email, admin notes, or spreadsheet IDs through `/api/invite/[code]`.
- Does not modify the Master Google Spreadsheet schema (`docs/vow/master_spreadsheet_schema.md`).
