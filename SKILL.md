---
name: feelcraft
description: Anti-AI-slop motion physics and micro-interaction craft skill for everyday web apps. Trigger when building or polishing React, Next.js, Vue, Svelte, Tailwind, or CSS interfaces—especially buttons, modals, drawers, tabs, forms, toasts, accordions, loading states—or when auditing UI code for janky transition-all, layout thrashing, dead click feel, or missing prefers-reduced-motion support.
license: MIT
compatibility: "Compatible with Antigravity, Codex, Cursor, Claude Code, and Gemini CLI. Motion audit script requires Node.js >= 18."
---

# FeelCraft — Anti-AI-Slop Motion & Micro-Interaction Craft

See [skills/feelcraft/SKILL.md](./skills/feelcraft/SKILL.md), the physics references in [skills/feelcraft/references/](./skills/feelcraft/references/physics-tokens.md), and the zero-dependency motion auditor at [skills/feelcraft/scripts/audit-motion.mjs](./skills/feelcraft/scripts/audit-motion.mjs).

Quick audit:
```bash
node skills/feelcraft/scripts/audit-motion.mjs . --json
```
