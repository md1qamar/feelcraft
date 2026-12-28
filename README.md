# FeelCraft

**Anti-AI-slop motion physics & micro-interaction craft skill for Antigravity, Cursor, Codex, and Claude Code.**  
Includes a **zero-dependency motion & layout-thrash linter** (`audit-motion.mjs`) so agents verify 60fps tactile feel before shipping.

![Before vs After FeelCraft Motion Comparison](./assets/before-after.gif)

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![Agent Skills Standard](https://img.shields.io/badge/Agent_Skills-SKILL.md-black.svg)](./skills/feelcraft/SKILL.md)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-34d399.svg)](#motion-audit-script-zero-dependencies)

---

## Why FeelCraft?

Design skills like `hallmark` and `impeccable` fix static colors and typography — yet AI-generated web apps still **feel dead and robotic**:
- Instant pop-in modals with zero deceleration
- Buttons with no press feedback (`scale(0.97)`)
- Sloppy `transition-all` flickering across theme/layout changes
- Main-thread jank from animating `height`, `width`, `top`, or `left`
- Missing `prefers-reduced-motion` accessibility guards

FeelCraft teaches coding agents **Linear / Stripe / Apple-grade micro-interaction physics** and enforces it with a static auditor.

---

## 10-Second Install

Works across **Antigravity**, **Codex**, **Cursor**, and **Claude Code** via the [Agent Skills open standard](./skills/feelcraft/SKILL.md):

```bash
# Install into Antigravity
npx skills add md1qamar/feelcraft -a antigravity

# Install into Cursor, Codex, or Claude Code
npx skills add md1qamar/feelcraft
```

---

## What the Skill Teaches Your Agent

| Banned AI Motion Slop | FeelCraft Standard |
| --- | --- |
| `transition-all` / `transition: all` | Explicit GPU-only transitions: `transition-[transform,opacity,background-color]` |
| Animating `height` / `width` / `top` / `left` | `transform: translate3d()` / `scale()` or CSS Grid `0fr -> 1fr` accordions |
| Dead flat `<button>` clicks | Tactile `active:scale-[0.97]` press detent (`150ms cubic-bezier(0.2, 0, 0, 1)`) |
| Bouncy toy springs (`damping: 10`) | Tight productivity springs (`stiffness: 420–500, damping: 32–36`) |
| Sluggish `500ms–700ms` UI hovers | Crisp `120ms–200ms` controls, `200ms–320ms` sheets & modals |
| Ignoring OS motion settings | Mandatory `@media (prefers-reduced-motion: reduce)` or `<MotionConfig reducedMotion="user">` |

### Included References
- [SKILL.md](./skills/feelcraft/SKILL.md) — 4-phase motion engineering workflow
- [physics-tokens.md](./skills/feelcraft/references/physics-tokens.md) — Drop-in CSS variables, Tailwind classes & Framer/Motion spring presets
- [interaction-recipes.md](./skills/feelcraft/references/interaction-recipes.md) — Tactile submit morphs, `0fr -> 1fr` accordions, sliding tab pills, origin-aware dialogs
- [banned-motion-slop.md](./skills/feelcraft/references/banned-motion-slop.md) — Hard anti-pattern checklist

---

## Motion Audit Script (Zero Dependencies)

Built strictly on Node.js built-ins (`node:fs`, `node:path`) — zero `npm install` required:

```bash
# Run from an installed skill directory
node skills/feelcraft/scripts/audit-motion.mjs .

# Machine-readable JSON output for agents
node skills/feelcraft/scripts/audit-motion.mjs . --json

# Or via npx
npx feelcraft .
```

### Rules Checked
- `motion/transition-all` (`high`)
- `motion/layout-thrash` (`high`)
- `motion/missing-reduced-motion` (`high`)
- `motion/sluggish-duration` (`medium`)
- `motion/dead-interactive` (`medium`)
- `motion/linear-ui-easing` (`low`)
- `motion/will-change-abuse` (`low`)

---

## Motion examples

### Tactile spring for a button


The tactile preset uses stiffness 500, damping 34 and mass 0.7 for a quick press. With Motion for React installed, wrap the app in `MotionConfig` to honor the user's reduced-motion preference.

```tsx
import { MotionConfig, motion } from "motion/react";
export function SaveButton() {
  return (
    <MotionConfig reducedMotion="user">
      <motion.button whileTap={{ scale: 0.97 }} transition={{ type: "spring", stiffness: 500, damping: 34, mass: 0.7 }}>
        Save
      </motion.button>
    </MotionConfig>
  );
}
```

For cards and popovers, try the crisp preset (stiffness 380, damping 30, mass 0.9); for drawers, try sheet (340, 36, 1). See [physics tokens](./skills/feelcraft/references/physics-tokens.md) for all presets.

### Avoid layout-thrashing transitions

The audit flags `transition: all` as `motion/transition-all` and transitions on width as `motion/layout-thrash`. For a visual hover effect, a transform avoids changing layout; it can overlap neighbors, so use a different pattern when reflow is needed.

```css
/* Before: animating width triggers layout */
.card { transition: width 200ms ease; }
.card:hover { width: 110%; }
```

Instead, animate `transform` and remove the effect for users who request reduced motion:

```css
.card { transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1); }
.card:hover { transform: scale(1.02); }
@media (prefers-reduced-motion: reduce) {
  .card { transition: none; }
  .card:hover { transform: none; }
}
```

---

## Example Prompts to Trigger FeelCraft

- *"Audit our UI components with FeelCraft and fix any janky `transition-all` or layout-thrashing animations."*
- *"Upgrade this dashboard's buttons, tabs, and modal transitions using FeelCraft spring physics."*
- *"Add tactile loading/success state morphs and `prefers-reduced-motion` support across the app."*

---

## Development

```bash
npm test
```

## License

MIT
