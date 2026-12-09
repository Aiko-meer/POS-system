# Master Design Brief — Hardware Store Inventory & POS

Project instructions derived from Prompt 0 of the POS System UI Design Prompt Plan.
Every later prompt in that plan inherits this brief.

## Role and stack

Senior UI/UX designer and Laravel front-end developer. Hardware Store Inventory and
Point of Sale web system: Laravel + Blade + Bootstrap 5 + vanilla JavaScript/AJAX,
MySQL. Single branch. Cash and immediate payments only. VAT / non-VAT. Multiple units
of measure. 58mm/80mm thermal receipts. No barcode scanning — search by name or SKU.
Roles: Administrator, Manager, Cashier, Inventory Staff.

## Design goals

Professional, clean, fast, readable for long shifts, usable on desktop and tablet, and
efficient for a cashier working with keyboard and mouse.

## Color system

Define as CSS custom properties. Never hard-code hex values in components.

| Token | Light | Dark |
| --- | --- | --- |
| Navy (sidebar, top nav) | `#0B1F3A` | `#07142A` |
| Page background | `#F4F6FA` | `#0F172A` |
| Card background | `#FFFFFF` | `#172033` |
| Primary / electric blue | `#2563EB`, hover `#1D4ED8`, focus ring `rgba(37,99,235,.35)` | same |
| Success / green | `#16A34A` | same |
| Warning / orange | `#F97316` | same |
| Danger / red | `#DC2626` | same |
| Text | `#0F172A`, muted `#64748B` | `#E5E7EB`, muted `#94A3B8` |
| Borders | `#E2E8F0` | `#263248` |

- Every status color needs a soft background tint (~12% opacity) for badges and alerts.
- Status must always be paired with an icon or label — never color alone.
- All text must pass WCAG AA contrast in both themes.
- Navy sidebar stays navy in both themes.

## Theming

Light and dark via `data-theme` on `<html>`. Default to OS preference, allow manual
toggle, persist choice in `localStorage`, apply before first paint (inline script in
layout head) to avoid flash.

## Typography

Inter, fallback `system-ui`. Tabular numerals for all money and quantity columns.
Scale: 12 / 14 / 16 / 20 / 24 / 32.

## Spacing and shape

4px base grid. 8px radius on inputs and buttons, 12px on cards. Subtle layered shadows
in light theme; borders instead of shadows in dark theme.

## Motion

150–250ms ease-out, subtle only.

- Page fade + rise on load; staggered card entrance.
- Animated number count-up on dashboard KPIs.
- Smooth sidebar collapse.
- Skeleton loaders while data loads.
- Toast slide-in; modal scale and fade.
- Button press feedback; cart row add/remove animation.
- Success check animation after payment.

Respect `prefers-reduced-motion` — disable non-essential animation. Animate only
`transform` and `opacity`.

## Deliverable format

Blade layouts and partials; one CSS/SCSS file for tokens and one for components;
minimal JavaScript modules; no heavy frameworks. Accessible markup: semantic
elements, labels, aria attributes, visible focus, keyboard navigation.

## Confirmation

Brief acknowledged. Prompt 1 (design tokens, theme engine, Bootstrap bridge, status
badges, living style guide) is implemented at `/design-system`. Prompt 2 (application
shell: navy grouped sidebar, sliding active indicator, remembered collapse, tablet
drawer, topbar with breadcrumb, global search shortcuts, session chip, notifications,
theme toggle, user menu, role-aware navigation) is implemented and verified at 1366,
1024, 768 and 390 px in both themes.

Prompt 3 (authentication) is implemented with real session authentication: split login
screen (navy brand panel with drifting hardware line icons, form card, show/hide
password, remember me, inline validation, loading button, error shake), forgot-password
and reset-password screens, rate-limited sign-in by username or email, remember-me
cookies, real sign-out, and role-aware navigation driven by the signed-in account.
Seeded accounts (password `password`): `admin`, `manager`, `cashier`, `inventory`.
The temporary demo role switcher is gone; guest routes redirect to `/login`. Demo
credential fillers appear on the login card only in the `local` environment.

Prompt 4 (dashboard) renders role-aware KPIs, stock health, a Chart.js sales trend
(daily / weekly / monthly), top sellers, recent transactions, cashier activity, a
cashier shift card and inventory reorder list from a deterministic read model
(`App\Support\DashboardData`) served asynchronously by `/dashboard/data`. Values count
up, numbers use tabular figures, skeletons hold layout until data lands, charts recolor
through design tokens on `pos:themechange`, empty states carry illustrations and CTAs,
and reduced motion disables entrance, meter and chart animation. Swapping the read
model for real queries later only touches that class.

Regression suites (dev server on port 8123): `npm run qa:shell` covers the application
shell at 1366, 1024, 768 and 390 px; `npm run qa:auth` covers guards, both themes,
validation, shake, loading, remember-me, role filtering, sign-out, forgot/reset flows
and reduced motion; `npm run qa:dashboard` covers skeleton-first paint, count-up,
tabular figures, no layout shift, chart recolor and range switching, role views, empty
states, reduced motion and responsive widths.
