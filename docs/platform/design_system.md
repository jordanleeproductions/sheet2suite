# Sheet2Suite Monarch Design System & Aesthetic Engine

The Sheet2Suite design system is built on the **Monarch Design Language** and **Editorial Utility** aesthetic—marrying the high-density precision of financial software with the elegance of bespoke editorial publishing.

---

## 1. Core Principles & Philosophy

1. **Spreadsheet Precision, Zero SaaS Clutter:** Replaces generic SaaS tropes (bloated bento grids, oversized pill badges, blurry drop shadows) with crisp hairline borders, dense typographic hierarchy, and tabular data discipline.
2. **Plain-Language Human Ergonomics:** Eliminates accounting and developer jargon from user-facing screens (e.g. "Left to spend" instead of "Remaining Allocation Cushion", "Guests & RSVPs" instead of "Relational Entity Registry").
3. **Tactile Touch Targets:** All interactive controls (buttons, segmented toggles, edit chips) enforce a minimum hitbox of $\ge 44\text{px}$–$48\text{px}$ on mobile viewports ($\le 768\text{px}$). Form inputs enforce a minimum height of $48\text{px}$ and $16\text{px}$ font size to prevent iOS Safari auto-zoom.

---

## 2. Typographic Hierarchy

Sheet2Suite employs a three-font typographic architecture:

| Font Role | Primary Font | Fallbacks | Usage |
|---|---|---|---|
| **Display / Editorial Serif** | `Newsreader` (`--font-serif`) | `Playfair Display`, `Georgia`, serif | Mastheads, major section titles, table names, celebratory cards |
| **Interface Sans** | `Inter` (`--font-sans`) | `-apple-system`, `BlinkMacSystemFont`, sans-serif | Form controls, input text, buttons, body copy, dialog content |
| **Technical Monospace** | `JetBrains Mono` / `Geist Mono` (`--font-mono`) | `Menlo`, `Monaco`, monospace | Numbers, currency amounts, dates, timestamps, status deltas, metric strip labels |

> Tabular numerals and slashed zeroes (`font-feature-settings: "tnum" 1, "zero" 1; font-variant-numeric: tabular-nums slashed-zero;`) are strictly enforced across all monetary figures and calculations.

---

## 3. Radii, Borders & Color Palette

- **Radii Discipline:** Clamped to strict low-radius corners (`rounded-[3px]`, `--border-radius-xs: 2px`, `--border-radius-sm: 2px`, `--border-radius-md: 3px`, `--border-radius-lg: 4px`).
- **Hairline Rules:** Elevated cards and panels utilize crisp 1px hairline rules (`border-slate-200` / `border-slate-800`) rather than fuzzy drop shadows.
- **Core Semantic Palette:**
  - **Canvas Paper:** Crisp paper white (`#FFFFFF`) or low-glare dark slate (`#0B0F17`).
  - **Structural Pane:** Off-white background pane (`#F8FAFC`) or elevated dark container (`#121824`).
  - **Ink:** Deep slate text and active action buttons (`#0F172A`).
  - **Reconciled / Paid:** Emerald green (`#059669` text, `#ECFDF5` background).
  - **Milestone / Alert:** Restrained champagne gold (`#D4AF37`) and ruby alert (`#EF4444`).

---

## 4. Multi-Theme Architecture

Themes are declared via root HTML attributes `data-style` and `data-theme` and defined in `src/app/theme.css` and `src/lib/themePresets.ts`:

### 4.0 Soft Ceramic (`data-style="soft-ceramic"` — Default Suite, Admin & Vow Theme)
- **Typography:** Uses geometric sans (`Montserrat`, `--font-montserrat-google`) for display titles and section headers to match the Sheet2Vow wordmark, paired with `Inter` UI copy and `JetBrains Mono` tabular figures.
- **Palette & Surfaces:** Warm monochromatic matte stone canvas (`#F0EFEA` to `#EAE8E3` in light mode; warm matte charcoal `#1E1D1B` to `#22201E` in dark mode) with deep charcoal primary ink (`#1C1C1E`), muted warm gray secondary labels (`#7A7874`), and restrained warm terracotta/coral (`#E05A47` / `#F0715E`) strictly for active states, progress bars, and focus rings.
- **Tactile Depth & Radii:** Eliminates hard 1px borders on primary cards and controls in favor of diffused dual-shadows (`--neu-shadow-raised`, `--neu-shadow-raised-sm`, `--neu-shadow-inset`, `--neu-shadow-inset-sm`) paired with generous radii (`18px–24px` cards, `9999px` pill inputs/toggles/buttons) and whisper-thin WCAG edges (`--color-card-border`).
- **Desktop Sidebar:** Monochromatic warm stone surface (`#EAE8E3` in light mode, `#191816` in dark mode) with inset pill search trigger and extruded terracotta-accented active navigation pills.
- **Dense Tables Guardrail:** Table wrappers (`.s2v-table-card`, `.budget-desktop-table`, `.music-table-container`) sit as extruded ceramic containers (`22px` radius), while inner `.s2v-table` rows remain flat with subtle warm hairline dividers (`--color-border`) to preserve scannability and mobile performance.
- **Inner Modules, Kanban & Drawers:** Overview cards (`.s2v-module-card`, `.action-center-panel`), drawer sections (`.monarch-drawer-section`), and popover menus (`.s2v-menu-pop`) use extruded ceramic surfaces with breathing room so shadows never clip; Kanban columns (`.kanban-column`) use recessed ceramic channels hosting extruded task cards (`.kanban-task-card`), and form quick-pick chips (`.s2v-pill-chip`) use tactile pill elevation with terracotta active rings.
- **Platform-Wide Radius Consistency:** A theme-scoped 3-tier normalization layer in `globals.css` (`18px–22px` cards/modals/popovers, `12px` recessed sub-panes, `9999px` buttons/badges, excluding print previews and circular avatars) combined with CSS radius tokens (`--border-radius-xs`, `--border-radius-sm`, `--border-radius-md`) across core modules guarantees uniform corner geometry across all 4 themes.

### 4.1 Editorial Minimalist (`data-style="editorial"`)
- **Desktop Sidebar:** Contrasting ink slate background (`#090D16`), hairline borders (`#1E293B`), white text, crisp muted labels (`#94A3B8`), and dark elevated active nav highlights.
- **Content Area:** Crisp paper white background, Playfair Display serif headers, and subtle dark slate hairline rules.

### 4.2 Muted Neo-Brutalism (`data-style="neo-brutalism"`)
- **Borders & Shadows:** 2px–3px solid slate borders with hard zero-blur directional drop shadows (`3px 3px 0px 0px #121824` in light mode, `3px 3px 0px 0px #00ED64` in dark mode).
- **Feel:** High-contrast, tactile, engineered, featuring `Geist Mono` code tags and bold 2px borders.

### 4.3 Botanical Romance (`data-style="botanical-romance"`)
- **Desktop Sidebar:** Dominant rich forest green (`#1B4332`), `#25583E` hairline borders, and `#2D6A4F` active highlights.
- **Content Area:** Warm organic cream (`#FAF7F2`), crisp paper white (`#FFFFFF`), warm off-white pane (`#F4EFEA`), and deep earthy slate typography (`#1F2E26`).

---

## 5. Reusable Monarch UI Primitives

### 5.1 `<PageHeaderCard />` (`src/components/vow/PageHeaderCard.tsx`)
Standardized header component across modules featuring an editorial serif title, sans subtitle, count badge, integrated segment switcher (e.g., Reception vs Ceremony, Cards vs Table), and responsive action buttons.

### 5.2 `<PageMetricStrip />` (`src/components/vow/PageMetricStrip.tsx`)
Monarch Money-inspired hero metric strip rendering 3 to 4 operational indicators with uppercase monospace labels, large tabular figures, colored delta pills, and click-to-filter triggers. Reflows into a balanced 2x2 grid on mobile viewports ($\le 768\text{px}$).

### 5.3 `<SlideOverDrawer />` & `<MonarchForm />`
- **Slide-Over Panel ($\ge 641\text{px}$):** Right-hand slide-over inspector replacing popup modals. Includes adjacent record pager navigation (`↑ Previous` / `↓ Next`), backdrop blur, and sticky bottom action bar.
- **Bottom Sheet Drawer ($\le 640\text{px}$):** Automatically reflows into a native bottom sheet with touch drag handle, rounded top corners (`20px`), full-width inputs, and hardware safe-area padding.
- **Form Primitives:** `<DrawerSection>`, `<DrawerRow>`, `<DrawerField>`, `<PriorityPills>`, `<QuickDateChips>`, and `<QuickAssignChips>`.

---

## 6. Ambient Sync Indicator (`AmbientSyncIndicator.tsx`)

Routine spreadsheet synchronization is decoupled from floating popups to prevent screen clutter:
- **Location:** Docked in the sticky top masthead beside workspace controls.
- **States:**
  - **Saving:** Animated spinner with `"Saving..."` / `"Saving changes..."`.
  - **Saved:** Transitions smoothly to an emerald green check badge with `"Saved"` / `"Saved to Sheets"` and timestamp tooltip, before quietly fading to idle (`opacity: 0`) after 3.2s.
  - **Error:** Displays high-visibility retry badge with 1-click manual retry trigger.

---

## 7. Decoupled Toast Notification System (`ToastNotification.tsx`)

- **Scope Separation:** Routine auto-saves are handled by `AmbientSyncIndicator`. Floating toasts are strictly reserved for high-value milestone actions (e.g. export generated, link copied, session restored, network errors).
- **Aesthetic Refinement:** Frosted glass surface (`backdrop-filter: blur(16px)`), subtle 1px border, rounded squircle icon badges, and a bottom auto-dismiss duration progress bar.
- **Queue Discipline:** Enforces a strict maximum of **2 visible toasts** with message deduplication, mobile-safe bottom positioning at `calc(4.75rem + env(safe-area-inset-bottom, 0px))`, and smooth slide-out exit animations.

---

## 8. Brand Identity & Vector Logo System (`BrandLogo.tsx`)

Official vector brand marks live under `public/brand/` and are rendered via `<BrandLogo />` (`src/components/BrandLogo.tsx`):
- **Icon Mark:** `public/brand/sheet2suite-icon.svg` (`1:1`) — used for browser favicons (`src/app/layout.tsx`, `src/app/vow/layout.tsx`, `src/app/vault/layout.tsx`), collapsed desktop sidebar, mobile bottom-sheet drawer, sign-in modal, subpage navigation bars, and admin console header.
- **Wordmarks:** `sheet2suite-logo.svg` / `sheet2suite-white.svg` (`6:1`), `sheet2vow-logo.svg` / `sheet2vow-white.svg` (`16:3`), and `sheet2vault-logo.svg` / `sheet2vault-white.svg` (`6:1`).
- **Automatic Surface Contrast:** `<BrandLogo surface="auto" />` follows `useSheet2Theme()` to select the white wordmark in dark mode and black wordmark in light mode. Always-dark containers (such as the Editorial and Botanical Romance desktop sidebars) pass `surface="dark"` explicitly.

---

## 9. Motion, Micro-Interactions & Ergonomics (`globals.css`, `MorphIcon.tsx`)

- **Confirmation Pulse (`.anim-success-pulse`):** One-shot `480ms` emerald ring pulse confirming completed saves (`AmbientSyncIndicator`), success toasts (`ToastNotification`), and copied links (`ShareModal`, `VendorShareLinkManager`).
- **Blur-Crossfade Icon Swaps (`<MorphIcon />` / `.anim-icon-blur-in`):** Pure-CSS `180ms` blur-crossfade wrapper preventing abrupt visual snaps across sync states, copy buttons, sidebar collapse toggle, theme toggles, and audio preview controls.
- **Editorial Masks (`.scroll-mask-y`, `.scroll-mask-x`, `.anim-mask-reveal`):** CSS `mask-image` scroll-edge fades on scrollable overlays (`SlideOverDrawer`, `CommandPalette`) and subtle `clip-path` reveal on `VowMasthead`.
- **Fitts's Law Icon Targets (`.fitts-icon-btn`):** Enforces minimum `36×36px` desktop / `42×42px` mobile touch hitboxes on dismiss and navigation icon controls (`ToastNotification`, `SlideOverDrawer`, `CommandPalette`, `VowMobileNav`).
- **Spatial Continuity & Hick's Law Navigation:** `VowSidebar` keeps the brand icon and nav icons anchored while smoothly expanding labels in-place across 3 scannable module clusters (`Planning`, `Logistics`, `Details`). `MobileFAB` speed-dial actions fan smoothly out of the FAB anchor, and Help Center accordions expand smoothly via CSS Grid (`.s2v-accordion-grid`).
- **Rubber-Band Mobile Bottom Sheets (`useBottomSheetDrag.ts`):** Touch drag-to-dismiss with damped upward rubber-band overscroll and velocity-aware snap-back on `SlideOverDrawer` and `VowMobileNav`.
- **Doherty Threshold Perceived Load (`vowSnapshotCache.ts` & `MonarchPageSkeleton.tsx`):** Stale-while-revalidate workspace snapshot caching (`sessionStorage` + `localStorage`, 24h TTL, 4-workspace cap, cleared on disconnect) hydrates workspaces and tab switches in `< 50ms` while fresh `/api/sync` data revalidates quietly via `AmbientSyncIndicator` (`'syncing'` state). Uncached cold loads render `MonarchPageSkeleton`, a tab-aware hairline skeleton mirroring `PageHeaderCard`, `PageMetricStrip`, and module content geometry.
- **Hairline Data Tables & Aligned Numerals (`.s2v-table`, `.s2v-num`):** Standardized grid-free table styling with thin `1px solid var(--color-border)` horizontal row dividers only (no vertical cell borders or heavy muted rules), subtle `160ms` row hover tints on pointer devices, and right-aligned fixed-decimal `tabular-nums` currency formatting (`formatCurrency(val, currency, true)`) across financial tables (`BudgetLedgerManager`, `VendorManager`) so every dollar amount aligns cleanly at the decimal point.
- **Hover-Reveal Row Actions & Portal Overflow Menus (`.s2v-row-actions`, `RowActionMenu.tsx`):** Dense 2-action tables (`BudgetLedgerManager`, `VendorManager`, `MusicManager`) softly dim inline row controls at rest on pointer devices and reveal them smoothly on row hover or keyboard `:focus-within` (while staying fully visible on touch devices). High-action tables (`AdminTrackerTab`) collapse secondary controls into a viewport-aware, portal-rendered `<RowActionMenu />` (`...`) that avoids `overflow-x: auto` clipping.
- **Interactive Hover & View Settle Polish (`.s2v-card-hover`, `.s2v-btn-ghost`, `.s2v-view-fade`):** Hairline-restrained card/button hover feedback, tactile `.btn-pressable` active states, and gentle `160ms` view-mode fade transitions across dashboard cards, guest RSVP toggles, and table/card switchers.
- **Progress Load Sweep & Milestone Celebrations (`.s2v-progress-fill`, `confetti.ts`):** GPU-accelerated `scaleX` load animations sweep every progress bar smoothly from 0% to its current percentage on mount (`PageMetricStrip`, `DashboardMetrics`, `BudgetLedgerManager`), while marking a Thank You card as `Sent` or `Delivered` fires a lightweight confetti celebration burst (with a larger milestone burst upon 100% completion). Both automatically respect `prefers-reduced-motion: reduce`.
- **Portal Multi-Select Filters (`MultiSelectFilter.tsx`):** Reusable portal-rendered multi-select dropdowns allow combining multiple statuses, priorities, or categories at once across Thank Yous, Guests, Vendors, and Photo Shot Lists without clipping inside overflow containers.
- **Reduced Motion Accessibility:** Global `@media (prefers-reduced-motion: reduce)` guard disables non-essential keyframes (including `.s2v-skeleton-shimmer`, `.s2v-view-fade`, `.s2v-menu-pop`) and shortens transitions automatically.


