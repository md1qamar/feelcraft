# FeelCraft Interaction Recipes

Use these 6 production-grade patterns whenever building core app components.

---

## 1. Tactile Submit Button with State Morph (`Idle -> Loading -> Done`)

Avoid jarring text width snaps or silent clicks. Keep button width stable and crossfade label/icon states cleanly:

```tsx
<button
  type="submit"
  disabled={status === 'loading'}
  className="relative inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-[transform,background-color,opacity] duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:bg-indigo-500 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-70"
>
  {status === 'loading' && <Spinner className="h-4 w-4 animate-spin" />}
  {status === 'saved' && <CheckIcon className="h-4 w-4 animate-pop-in" />}
  <span>{status === 'loading' ? 'Saving...' : status === 'saved' ? 'Saved' : 'Save Changes'}</span>
</button>
```

---

## 2. GPU-Safe Accordion / Collapsible (Zero `height` Thrashing)

Never animate `height: 0 -> 240px` or `max-height: 999px` (which breaks easing timing). Use CSS Grid `0fr -> 1fr`:

```css
.accordion-content {
  display: grid;
  grid-template-rows: 0fr;
  opacity: 0;
  transition:
    grid-template-rows 240ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 180ms ease-out;
}
.accordion-content[data-open="true"] {
  grid-template-rows: 1fr;
  opacity: 1;
}
.accordion-inner {
  overflow: hidden;
}
```

---

## 3. Sliding Segmented Control / Tab Pill

Never abruptly swap background color on tabs. Move one shared pill (`layoutId` in Motion or CSS `translateX`):

```tsx
{tabs.map((tab) => (
  <button
    key={tab.id}
    type="button"
    onClick={() => setActive(tab.id)}
    className="relative z-10 px-3 py-1.5 text-sm font-medium transition-colors duration-150 active:scale-[0.97]"
  >
    {active === tab.id && (
      <motion.span
        layoutId="active-tab-pill"
        transition={{ type: 'spring', stiffness: 480, damping: 34 }}
        className="absolute inset-0 -z-10 rounded-md bg-white/10"
      />
    )}
    {tab.label}
  </button>
))}
```

---

## 4. Origin-Aware Modal & Sheet

Dialogs should feel like they emerge toward the user—not teleport or drop 100px across the screen:

- **Dialog entrance:** `opacity: 0 -> 1` + `transform: scale(0.96) translateY(6px) -> scale(1) translateY(0)` over `220ms cubic-bezier(0.22, 1, 0.36, 1)`.
- **Backdrop fade:** `opacity: 0 -> 1` over `180ms ease-out` (avoid heavy `backdrop-blur` transitions on low-end GPUs; keep blur static and fade opacity).
- **Drawer / Bottom sheet:** `transform: translate3d(...)` using `--ease-drawer` (`280ms cubic-bezier(0.32, 0.72, 0, 1)`).

---

## 5. Smooth Skeleton -> Content Reveal

Never hard-snap from skeleton boxes to text. Crossfade mounted content in `180ms` (`opacity: 0 -> 1, translateY(4px -> 0)`) and delay skeletons by `120ms` (`animation-delay` or mount threshold) so fast `<100ms` cache hits never flash a skeleton!

---

## 6. Interactive List / Toast Stacking

- Limit stagger delays to `25ms–40ms` per item with a **hard total cap of `200ms`** (`Math.min(index * 30, 180)`) so item #15 doesn't arrive half a second late.
- Always use `transform: translate3d(0, 8px, 0)` + `opacity` for toast entrance.
