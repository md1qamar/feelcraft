---
name: feelcraft
description: Anti-AI-slop motion physics and micro-interaction craft skill for everyday web apps. Trigger when building or polishing React, Next.js, Vue, Svelte, Tailwind, or CSS interfaces—especially buttons, modals, drawers, tabs, forms, toasts, accordions, loading states—or when auditing UI code for janky transition-all, layout thrashing, dead click feel, or missing prefers-reduced-motion support.
license: MIT
compatibility: "Compatible with Antigravity, Codex, Cursor, Claude Code, and Gemini CLI. Motion audit script requires Node.js >= 18."
---

# FeelCraft — Anti-AI-Slop Motion & Micro-Interaction Craft

AI coding agents solve colors and spacing, then ship **dead, robotic interfaces**: instant-pop modals, zero press feedback on buttons, sloppy `transition-all`, sluggish `500ms` hovers, and layout-thrashing `height`/`width` animations.

FeelCraft enforces **Linear / Stripe / Apple-grade tactile motion physics** across your UI without turning the app into a noisy marketing circus.

---

## Core Philosophy (Read Before Touching UI Code)

1. **Purposeful, Never Decorative:** Every animation must answer a spatial or state question (*Where did this come from? Did my click register? Is work in progress?*).
2. **Fast & Interruptible:** Micro-interactions (`hover`, `active`, `toggle`) belong in **`120ms–200ms`**. Drawers, dialogs, and popovers belong in **`200ms–320ms`**. Exits are ~25% faster than entrances.
3. **GPU-Composited Only:** Animate **only** `transform`, `opacity`, `clip-path`, or `filter`. Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, or `all`.
4. **Tactile Press Physics:** Real buttons depress slightly (`scale(0.97)`) on `:active` and respond within 1 frame. Never scale buttons *up* on click.
5. **Accessible by Default:** Every animated UI must respect `@media (prefers-reduced-motion: reduce)` or `<MotionConfig reducedMotion="user">`.

---

## Mandatory 4-Phase Workflow

### Phase 1: Baseline Motion Audit (Zero-Dependency Script)

Before editing or right after drafting UI components, run the bundled zero-dependency auditor to scan CSS/Tailwind/React/Vue/Svelte files:

```bash
node skills/feelcraft/scripts/audit-motion.mjs . --json
```

*(If installed globally or via `npx`, run `npx feelcraft . --json`.)*

Inspect every finding (`motion/transition-all`, `motion/layout-thrash`, `motion/missing-reduced-motion`, `motion/dead-interactive`, `motion/sluggish-duration`, `motion/linear-ui-easing`, `motion/will-change-abuse`).

### Phase 2: Select Physics & Curves from References

Read [references/physics-tokens.md](./references/physics-tokens.md) and [references/banned-motion-slop.md](./references/banned-motion-slop.md) before writing CSS or Motion code:

- **Micro-interaction hover/press:** `150ms cubic-bezier(0.2, 0, 0, 1)` + `active:scale-[0.97]`
- **Popover / Tooltip / Menu entrance:** `180ms cubic-bezier(0.22, 1, 0.36, 1)` (crisp ease-out from `scale(0.96) translateY(4px)`)
- **Drawer / Sheet / Dialog:** `280ms cubic-bezier(0.32, 0.72, 0, 1)` (tight deceleration curve)
- **Spring (Framer Motion / `motion`):** `{ type: "spring", stiffness: 420, damping: 32, mass: 0.8 }` for snappy UI controls; never bouncy (`damping < 20`) on productivity UI.

### Phase 3: Apply Signature Micro-Interaction Recipes

Use [references/interaction-recipes.md](./references/interaction-recipes.md) for:
- **Tactile Button + State Morph** (`Idle -> Loading -> Checkmark`)
- **GPU-Safe Accordion / Expand** (`grid-template-rows: 0fr -> 1fr`, zero `height: auto` thrashing)
- **Sliding Tab / Segmented Control Pill** (`layoutId` or `transform: translateX(...)`)
- **Origin-Aware Popover & Dialog** (`transform-origin` matching trigger)
- **Optimistic Shimmer Skeleton -> Crossfade Content**
- **Stacked Toast Notification Entrance/Exit**

### Phase 4: Re-Audit Until Clean

Re-run the motion auditor after your edits:

```bash
node skills/feelcraft/scripts/audit-motion.mjs .
```

Do not declare frontend work complete until `passed === true` (`0` critical/high motion defects and clean `prefers-reduced-motion` coverage).
