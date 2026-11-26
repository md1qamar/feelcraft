# FeelCraft Physics Tokens & Easing Curves

Copy these battle-tested timings and curves directly into your CSS, Tailwind config, or Motion/Framer components.

---

## 1. CSS Custom Properties (Drop into `globals.css` / `index.css`)

```css
:root {
  /* Easing curves */
  --ease-tactile: cubic-bezier(0.2, 0, 0, 1);          /* Micro presses, hover bg/border */
  --ease-out-expo: cubic-bezier(0.22, 1, 0.36, 1);     /* Popovers, cards, tooltips */
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);       /* iOS/Vaul-style sheets & dialogs */
  --ease-in-exit: cubic-bezier(0.4, 0, 1, 1);          /* Quick, clean exits */

  /* Durations */
  --dur-instant: 120ms;   /* Button press, focus ring, icon swap */
  --dur-fast: 170ms;      /* Hover background, dropdown, tooltip */
  --dur-normal: 240ms;    /* Dialog, tab indicator, accordion */
  --dur-sheet: 300ms;     /* Full drawer or side panel */
}

/* Mandatory global reduced-motion safety */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 2. Tailwind Utility Patterns (Instead of `transition-all`)

Always specify **exact** transition properties so unintended layout properties never animate:

| Element | Correct Tailwind Classes | Why |
| --- | --- | --- |
| Primary Button | `transition-[transform,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.97]` | Snappy press without layout jump |
| Icon Button | `transition-[transform,background-color,color] duration-150 active:scale-95` | Tactile detent on small targets |
| Card Hover | `transition-[transform,border-color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5` | Subtle lift without layout reflow |
| Toggle Switch Knob | `transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]` | GPU-only knob glide |
| Popover / Menu | `transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)]` | Crisp appearance from trigger |

---

## 3. Framer Motion / `motion/react` Spring Presets

```ts
export const FEEL_SPRINGS = {
  /** Snappy buttons, switches, sliding tab pills */
  tactile: { type: 'spring' as const, stiffness: 500, damping: 34, mass: 0.7 },

  /** Cards, popovers, dropdowns, stacked toasts */
  crisp: { type: 'spring' as const, stiffness: 380, damping: 30, mass: 0.9 },

  /** Drawers, bottom sheets, command palettes */
  sheet: { type: 'spring' as const, stiffness: 340, damping: 36, mass: 1 },
};

export const FEEL_TAP = { scale: 0.97 };
```

Wrap your app root once so every Motion animation honors OS accessibility automatically:

```tsx
import { MotionConfig } from 'motion/react'; // or 'framer-motion'

export function Providers({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
```
