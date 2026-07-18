---
version: alpha
name: Resonate Showcase
description: Repo-local visual contract for the deterministic identity-guided writing showcase.
colors:
  primary: "#2457D6"
  on-primary: "#F8FAF7"
  surface: "#F4F6F1"
  surface-elevated: "#FCFDF9"
  surface-muted: "#E7EBE5"
  on-surface: "#17201D"
  on-surface-muted: "#5E6863"
  border: "#D3D9D2"
  success: "#187A5B"
  warning: "#A65A12"
  danger: "#B33C32"
typography:
  display:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "56px"
    fontWeight: 700
    lineHeight: "60px"
  body:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "16px"
    fontWeight: 450
    lineHeight: "26px"
  label:
    fontFamily: "Avenir Next, Avenir, Segoe UI, sans-serif"
    fontSize: "13px"
    fontWeight: 650
    lineHeight: "18px"
  mono:
    fontFamily: "SFMono-Regular, Consolas, Liberation Mono, monospace"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: "18px"
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  button-secondary:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  input:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  interactive-panel:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.lg}"
---

# DESIGN.md

## Overview

Resonate should feel like a calm editorial workbench: precise enough for technical scrutiny, warm enough to invite exploration, and visibly different from generic AI dashboards. The product idea is the visual anchor. Structured identity, a before-and-after transformation, and the audit trace should carry the interface instead of decorative effects.

The direction is a full visual overhaul with stable information architecture. Routes, core navigation labels, demo behavior, legal copy, and the Resonate mark remain intact.

### Evidence Sources

- `app/globals.css` and `tailwind.config.ts` for the previous token implementation.
- `components/Layout.tsx` and `components/Components.tsx` for the existing shell and primitives.
- `views/Landing.tsx`, `views/Transform.tsx`, and `views/IdentityEditor.tsx` for the main public journey.
- `lib/demo.ts` and `docs/showcase/PRODUCT_DEFINITION.md` for the truthful product boundary.
- `docs/showcase/media/01-structured-identity.png` through `06-synthetic-billing.png` for current reproducible interface evidence.
- `public/Resonate-Logo.png` for the existing mark and primary blue.

### Surface Map

- Marketing: the landing page explains, proves, deepens, then opens the demo. It may use larger typography and more negative space.
- Workspace: the authenticated shell, transform editor, identity editor, history, memory, personas, and analytics prioritize orientation and inspection.
- System reference: architecture, settings, plans, documentation, privacy, and terms use quiet document layouts.
- Entry flows: login, signup, onboarding, and reset screens use the same tokens with one focused action and no production-service implication.

## Colors

Resonate uses a cool off-white canvas, charcoal-green ink, and one cobalt accent inherited from the mark. Cobalt is reserved for the current navigation state, primary actions, links, focus, and selected controls. Success, warning, and danger colors communicate actual UI state only.

Dark mode swaps the neutral canvas and ink roles while keeping cobalt recognizable. Do not invert individual sections or introduce unrelated purple, teal, or neon accents.

## Typography

Use the Avenir/Segoe system stack to keep the artifact credential-free and network-independent. Display type is compact and confident, not oversized. Body copy stays between 45 and 70 characters per line. Use the mono role only for JSON, engine identifiers, field labels, and deterministic trace data.

Do not mix in a decorative serif. Use sentence case for headings and controls. Reserve uppercase for very short structural labels, with no more than one eyebrow per three marketing sections.

## Layout

Marketing pages use a maximum 1280px inner width and asymmetric two-column compositions above 1024px. Product pages use a maximum 1440px working area with a persistent navigation rail above 768px. All asymmetric layouts collapse to one column below 768px.

Spacing follows an 8px base rhythm. Marketing sections use 80-120px vertical separation. Product screens use 20-40px. Avoid repeated equal-card grids; prefer one primary workspace plus a narrow inspector or a sparse list with one divider family.

## Elevation & Depth

Depth comes from surface contrast, one quiet border, and occasional cobalt-tinted shadows on interactive panels. Routine content stays flat. Do not apply shadows to every section or use glass effects, outer glows, or decorative grid lines.

## Motion

Motion communicates hierarchy and state: a short hero entrance, a result transition after transformation, and a restrained reveal for key proof sections. Use transform and opacity only, typically 180-500ms with an ease-out curve. Hover movement is limited to 1-2px. Disable non-essential motion under `prefers-reduced-motion`.

## Shapes

Panels use 16px radii, controls use 12px, compact tags use 8px, and avatars may be circular. Buttons are not pills. The logo remains unaltered. Icons come from the repository's existing Lucide family at a consistent 1.75 stroke width.

## Components

- Primary button: cobalt fill, off-white text, 12px radius, visible focus ring, 1px active depression.
- Secondary button: elevated neutral surface, charcoal text, one quiet border.
- Inputs: labels above, helper/error copy below, elevated surface, cobalt focus ring.
- Navigation: grouped by user intent, one active state, compact synthetic-session context at the bottom.
- Panels: used only for interaction, inspection, or a real state boundary.
- Empty/loading/error states: preserve the final layout footprint and state what the visitor can do next.
- Audit trace: show the deterministic engine, each attempt, decision, and reason without progress-bar decoration.

### Accessibility & States

All interactive targets are at least 40px tall. Focus is never removed without replacement. Disabled controls retain readable labels. Color never carries state alone. Mobile drawers trap the visible navigation area and close from an explicit control or backdrop. Dark and light themes must preserve AA text contrast.

## Voice & Content

Use concrete product language. Say "deterministic simulation", "synthetic memory", and "browser-local demo state" where the boundary matters. Do not call simulated output AI-generated, do not imply measured quality, and do not use aspirational startup filler. Buttons use short verbs such as "Open showcase", "Transform text", "Inspect identity", and "Switch persona".

## Do's and Don'ts

- Do make the transformation and its evidence the dominant visual.
- Do keep one clear action per screen and expose the synthetic boundary near consequential actions.
- Do preserve routes and navigation labels while improving grouping and hierarchy.
- Do not use AI-purple gradients, card mosaics, fake dashboards, decorative status dots, or badge clusters.
- Do not show provider logos, latency claims, production authentication, or real billing affordances.
- Do not use em dashes or decorative section numbering in visible copy.
- Do not add a network font, image dependency, provider call, or production credential.

## Open Questions

- A bespoke licensed typeface and refined wordmark could strengthen the identity later; neither is currently available in the repository.
- The root repository has no local `AGENTS.md` that can route future frontend agents to this file. Add that instruction only if repository-level agent guidance is intentionally introduced.
