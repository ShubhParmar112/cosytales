# DESIGN.md — Cosytales

Single source of truth for this project's visual system. Read before any UI change; update it when a token or rule changes.

## 1. Context
- **Product / audience:** a private birthday gift for one person, opened on a phone or laptop. In the first ten seconds she should feel addressed, not marketed to: a warm greeting, one envelope, one button.
- **Stack:** Vite + React 19 + TypeScript, plain CSS with custom properties (no Tailwind), GSAP ScrollTrigger for the scroll story, Canvas for the multilingual heart, Web Audio for original synthesised music. Tokens live in `src/styles/tokens.css` (`:root`). Every personal detail lives in `src/config/personalization.ts`.
- **Must-keep behaviour:** opening envelope, Coco & Daisy scroll story ending in a hug and kiss at the true page bottom, live counters from 2017-11-01, two-collection photo scrapbook with lightbox (keyboard + swipe + slideshow), multilingual heart, envelope letter with replay, three games, gift reveal, "One more hug?" overlay, music that starts on her tap of the opening button and loops (no toggle; a volume reminder sits above that button).

## 2. Direction
- **Idea in one sentence:** the whole page is the length of the rope between Coco and Daisy; every section she reads pulls them one step closer, and the day outside turns from morning cream to evening burgundy while it happens.
- **References:** Linear / Vercel (from `awesome-design-md`) for restraint only: a strict container, one spacing scale, hairline rules, a single accent used for actions. Storybook warmth (hand-drawn characters, paper, handwriting) is this project's own.
- **21st.dev references (structure only, nothing copied):** clothesline polaroids with pegs — https://21st.dev/@kedhareswer/components/polaroid-line-carousel ; deckle-edged paper letter — https://21st.dev/@kedhareswer/components/sealed-popup-letter
- **Character in one sentence:** an illustrated storybook set like a good editorial print piece; soft, warm and quiet, with one dusty-rose accent for every action.
- **Deliberately not:** a pink party page, emoji, confetti everywhere, rows of identical cards, gradient text, glassmorphism, stock photos, invented memories.

## 3. Tokens
### Colour (one light theme; the heart and finale scenes are dark by design)
| Token | Value | Use |
|---|---|---|
| `--cream` | #FFF8F0 | page canvas |
| `--paper` | #FFFDF9 | letter, polaroid frames |
| `--blush` | #F6DCE3 | soft section grounds |
| `--rose` | #D99BAA | decoration, hearts |
| `--rose-ink` | #A85A6D | primary action, links, focus ring (AA on cream) |
| `--cocoa` | #4A302D | primary text |
| `--cocoa-muted` | #6E524E | secondary text (AA on cream) |
| `--sage` | #A9B7A0 | Coco's party hat, leaves |
| `--gold` | #D8B77A | tape, sparkles, stars |
| `--night` | #321E2B | heart scene, finale |
| `--night-ink` | #F6E9E4 | text on night |

### Type
- Display: **Gloock** 400 (high-contrast serif, emotional headings), tracking −0.01em.
- Body: **Hanken Grotesk** variable, 17px / 1.6.
- Hand: **Caveat** 500–700, captions and signatures only.
- Scale (fluid): display `clamp(2.6rem, 6vw, 5.2rem)` / h2 `clamp(2rem, 4.2vw, 3.4rem)` / h3 1.5rem / body 1.0625rem / small 0.9375rem / hand 1.5rem.
- Multilingual phrases (canvas only): Noto Sans Devanagari, Gujarati, Bengali, Arabic, JP, KR, SC, subset to the exact phrases via Google Fonts `text=`.

### Space, radius, motion
- Spacing: 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 128 (`--s-1`…`--s-10`).
- Radius: 4 (photos, paper), 12 (panels), 999 (buttons, pills). Nothing else.
- Motion: 180ms for UI state, 600–900ms for reveals, `cubic-bezier(.2,.7,.2,1)`. Only `transform` and `opacity` animate. `prefers-reduced-motion: reduce` → no bobbing, no falling petals, heart draws complete, envelopes open instantly; Coco & Daisy still follow scroll (scroll-linked, user-driven) and the finale shows the hug as a still.

- Day to night: light and dark sections never meet in a hard line. Each change runs through `--dusk` (blush → rose → rose-ink-deep → `--dusk-plum` → night-deep), and the nav bar takes the colour of the section behind it.
- Shadows: `--shadow-soft` at rest, `--shadow-lift` for hover and floating things. Hover lifts 4px at most; buttons press to 0.975.

## 4. Components
- **Button (`.btn`)**: pill, rose-ink fill, paper text; hover darkens, active presses 1px, focus-visible 2px rose-ink ring with 3px offset, disabled 50% opacity. Secondary `.btn--ghost` is a hairline outline.
- **Polaroid**: paper frame 4px radius, 10px padding, 44px caption strip in Caveat, slight rotation from config, soft two-layer shadow. Develops once, when she reaches it. Button semantics; opens lightbox.
- **Envelope**: SVG body + CSS-3D flap; states closed / opening / open.
- **Wax seal**: uneven poured edge, raised lip, pressed well, heart standing proud. Flat fills, no glossy gradient.
- **Letter**: one sheet in three panels that unfold downwards; a faint light change marks each crease.
- **Timeline**: draws with her scroll (`--draw`), never un-draws; complete under reduced motion.
- **Dialogs** (lightbox, open-when card, hug): `role="dialog"`, focus moves in, Esc closes, focus returns.

## 5. Layout
- Container 1120px max, gutters `clamp(20px, 5vw, 48px)`; measure 62ch for prose.
- Sections 72–112px vertical padding; the fixed characters are always on screen. When words or buttons pass behind them (never photos: a face should not blur), the strip at their feet blurs softly (`.stage__ground`) so nothing is read through them. The one exception is the cake, which has its own pair.
- Breakpoints: 640, 900, 1200.

## 6. Accessibility
- AA contrast for text in both cream and night scenes; rose (#D99BAA) is decorative only, never text on cream.
- Every control reachable by keyboard; falling hearts are real buttons.
- Canvas heart has a visually hidden list of all phrases with `lang` attributes.
- Character overlay is `aria-hidden` and `pointer-events: none` except Coco (secret message, keyboard-reachable via a visually hidden button too).

## 7. Do / Don't
- Do: real photographs only, handwritten captions, one accent, generous space.
- Don't: tracked uppercase labels, eyebrows, emoji as icons, `transition: all`, animating layout properties, sound before her first tap.

## 8. Verification checklist
375 / 768 / 1280 / 1440. Opening → scroll to bottom (kiss fires once at true bottom) → counters tick → gallery lightbox (arrows, Esc, swipe, slideshow) → heart builds and pulses → letter opens and replays → each game start-to-finish → gift → One more hug (Esc closes) → music starts on the opening tap and keeps looping → console clean except 404s for photos not yet added.
