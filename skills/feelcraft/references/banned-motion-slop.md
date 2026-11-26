# Banned Motion Slop Patterns (Never Ship These)

When reviewing or writing UI code, eliminate every anti-pattern below.

| Banned Anti-Pattern | Why It Feels Like Slop | Replace With |
| --- | --- | --- |
| `transition-all` / `transition: all` | Animates unintended layout, font-size, and border properties; causes subtle flicker on theme/hydration changes. | Explicit properties: `transition-[transform,opacity,background-color]` |
| Animating `width`, `height`, `top`, `left`, `margin`, `padding` | Triggers main-thread browser **Layout** recalculation on every frame -> drops to 20-30fps jank. | `transform: translate3d(...)`, `scale(...)`, `clip-path`, or CSS Grid `0fr -> 1fr` |
| Bouncy springs (`damping: 8-15`, `cubic-bezier(0.34, 1.56, 0.64, 1)`) on SaaS UI | Makes menus, modals, and buttons feel like a cartoonish toy app. | High-damping crisp curves (`damping: 30-36`, `cubic-bezier(0.22, 1, 0.36, 1)`) |
| `duration-500` / `duration-700` on buttons, tooltips, dropdowns | Makes fast users feel like the app is lagging. | `120ms–200ms` for controls, `200ms–320ms` for overlays |
| `ease-linear` on drawers, cards, or popovers | Robotic constant velocity with harsh stop at end. | Ease-out / spring curve (`linear` is ONLY for continuous infinite spinners) |
| Buttons with zero `:active` / `whileTap` feedback | Clicking feels dead, especially on async actions. | `active:scale-[0.97]` or `whileTap={{ scale: 0.97 }}` |
| Permanent `will-change: transform, opacity` on static cards | Wastes GPU texture layers across the whole DOM. | Omit `will-change`, or apply temporarily only while actively dragging/animating |
| Ignoring `prefers-reduced-motion` | Causes vestibular discomfort for motion-sensitive users. | Global `@media (prefers-reduced-motion: reduce)` or `<MotionConfig reducedMotion="user">` |
