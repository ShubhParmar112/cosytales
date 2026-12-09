# Cosytales

*A little world, made entirely of us.*

A birthday website for one person. She opens an envelope, scrolls, and while she reads, Coco (you) slowly pulls Daisy (her) along a rope across the bottom of the screen. At the very bottom of the page they meet, hug and kiss.

Inside:

- **Opening:** a morning sky and a sealed envelope ("Hey, my favourite person.")
- **Our story:** 1 November 2017, a live years-to-seconds counter, a timeline that adds every anniversary on its own and draws itself as you scroll, and one line that counts the days since
- **Photos:** two scrapbook collections (yours pegged to a clothesline, hers as a taped collage) with a full-screen viewer: arrows, swipe, slideshow, Esc
- **Love in every language:** a few hundred phrases of "I love you" in 32 languages that fly in and form a beating heart (Canvas)
- **The letter:** an envelope that opens, a letter that unfolds, a handwritten signature, and a replay button
- **Playground:** *Catch the hearts* (30 seconds), *How well do you know us?* (quiz), *Open when…* (five letters)
- **A gift:** pull the ribbon, the lid flies off, a bouquet of red roses rises, confetti
- **Finale:** an evening sky, the meeting, and a full-screen *One more hug?*
- **Sound:** an original music-box tune generated in the browser. It starts when she taps "Open your little surprise" (the opening screen reminds her to turn her volume up) and loops for as long as the page is open. There is no off button.
- **Secret:** click Coco five times. Once they have met, he whispers a hint (`characters.secretHint`).
- **A hug back:** a button at the end opens WhatsApp with a message ready (`finale.hugBackMessage`). It goes to `finale.hugBackNumber`, which is published with the site; leave it empty to keep the number private.

Everything runs in the browser. There is no server, database, API key or login, so it works on GitHub Pages.

---

## 1. Install and run

You need [Node.js](https://nodejs.org) 20 or newer.

```powershell
npm install
```

```powershell
npm run dev
```

Open the address it prints (usually http://localhost:5173).

## 2. Build

```powershell
npm run build
```

The finished site is written to `dist/`. To preview that build locally:

```powershell
npm run preview
```

## 3. Make it yours

**Everything personal lives in one file:** [`src/config/personalization.ts`](src/config/personalization.ts). You never need to open a component.

| What | Where in the file |
|---|---|
| The dates (already set to `2017-11-01`) | `FIRST_MET_DATE`, `LOVE_START_DATE` |
| Her name, your name, her birthday | `people` (all empty on purpose: the site reads well without them and uses them once you add them) |
| Coco & Daisy's names, what he says at the hug, the secret note | `characters` |
| Opening and hero text | `opening`, `hero` |
| Real milestones for the timeline | `story.milestones` (anniversaries are added automatically) |
| Photo captions, alt text, tilt | `gallery` |
| The letter | `letter.paragraphs` (one string per paragraph) |
| Quiz questions | `quiz.questions` (two are switched off until you fill in real answers) |
| "Open when…" letters | `openWhen.envelopes` |
| The gift message | `gift` |
| Final messages | `finale` |
| Use your own song | `sound.musicSrc` |

Things I deliberately did **not** invent: her name, your name, her birthday, your favourite shared memory, and what always makes you both smile. The quiz has two questions for those, switched off with `enabled: false`. Fill in the real answers, then set them to `true`.

## 4. Add your photographs

Put them here (the names matter):

```
public/images/me/photo-1.jpg … photo-4.webp    ← you   ("That's me")
public/images/her/photo-1.jpg … photo-5.jpg    ← her   ("That's my favourite girl")
```

- Any of jpg, webp, avif or png works. If you change a file name or extension, change the `src` for it in `gallery` in the config.
- Aim for about 1600px on the long side and under 400 KB each. Squoosh (https://squoosh.app) converts to WebP in the browser. Portrait (4:5) crops look best.
- Until a file is there, the page shows an empty frame saying where it goes. Missing photos are never replaced with anything.
- Fewer? Delete that entry from the config.

> **Privacy:** a GitHub Pages site is public. Anyone with the link can open it and see the photos and letter. Search engines are asked not to index it (`noindex`), but that is a request, not a lock. Only add what you're both happy to share.

## 5. Change the music (optional)

The default tune is original and synthesised live, so it needs no licence. To use a track you own or have licensed, put it in `public/audio/`, e.g. `public/audio/our-song.mp3`, and set:

```ts
export const sound = { musicSrc: 'audio/our-song.mp3', effects: true };
```

Don't use a commercial song you don't have the rights to: the site is public.

## 6. Deploy to GitHub Pages

This folder is its own git repository (branch `main`). Nothing has been committed yet.

1. Create a new repository on GitHub, e.g. `cosytales`.
2. Commit and push:

   ```powershell
   git add .
   ```
   ```powershell
   git commit -m "Cosytales"
   ```
   ```powershell
   git remote add origin https://github.com/USERNAME/cosytales.git
   ```
   ```powershell
   git push -u origin main
   ```

3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`. The Actions tab shows the address when it finishes.

**Base path:** the site uses relative asset paths, so the same build works at both `https://USERNAME.github.io/REPOSITORY/` and `https://USERNAME.github.io/`. The workflow also sets the path explicitly: `/` for a repo named `USERNAME.github.io`, otherwise `/REPOSITORY/`. To force a value (for example a custom domain), add a repository variable called `BASE_PATH` under Settings → Variables → Actions. To build with a specific path locally:

```powershell
$env:BASE_PATH="/cosytales/"; npm run build
```

## 7. How it's built

- Vite + React 19 + TypeScript, plain CSS with custom properties. All colours, fonts and spacing are tokens in `src/styles/tokens.css`. The design system is written up in `DESIGN.md`.
- **Coco & Daisy** (`src/components/characters/`): original SVG characters styled after the couple (his glasses, stubble, watch, red thread and bouquet of roses; her wavy hair, jhumkas and embroidered kurta). Their colours are the `--coco-*` and `--daisy-*` tokens. The stage reads real page-scroll progress (GSAP ScrollTrigger keeps it in sync as content grows) and writes positions and the rope's curve straight to the DOM every frame, so React never re-renders while she scrolls. The rope tightens while she scrolls and goes slack when she stops. Reeled-in rope piles up by Coco's feet. The hug and kiss trigger only at the real bottom of the page.
- **The heart** (`src/components/sections/LanguageHeart.tsx`): one `<canvas>`. Phrases are laid out row by row inside the parametric heart *x = 16 sin³t, y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t*, measured so they never overlap, with a fixed seed so the layout is the same every time. Non-Latin scripts load from Google Fonts, subset to just the characters used. Screen readers get the full list of phrases with `lang` attributes.
- **3D:** I left out Three.js on purpose. It would add hundreds of KB to show a gift box that CSS transforms already render. The envelopes, letter fold and gift lid use CSS 3D, which costs nothing and works without WebGL.
- **Accessibility:** keyboard access everywhere (the falling hearts are real buttons), focus is trapped in dialogs and returned on close, Esc closes, tabs use arrow keys, AA contrast, and `prefers-reduced-motion` is respected. With reduced motion, the heart appears complete, nothing bobs, and the characters still follow scroll.

```
src/
  config/personalization.ts   ← edit this
  data/languages.ts           ← the 32 phrases
  components/
    characters/  animations/  navigation/  sections/
    gallery/     games/       interactive/
  hooks/  utils/  styles/
public/
  images/me/  images/her/  audio/
```
