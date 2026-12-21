# TLB Studios website

The public website of TLB Studios. Next.js App Router, static pages, one hand-written stylesheet and a
small WebGL2 engine. No database, no sign-in, no analytics, no environment variables.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Where things are

| Change | File |
| --- | --- |
| Name, address, email, WhatsApp, Instagram | `src/lib/site-config.ts` |
| Project facts (homepage and `/work/...`) | `src/lib/projects.ts` |
| Words on the homepage | `src/app/page.tsx` |
| The scripted demonstration | `src/components/home/cases.ts` |
| Colours, type, layout | `src/app/globals.css` |
| Camera, light and layout of each 3D scene | `src/engine/scenes.ts` |

## The engine (`src/engine`)

The scroll position alone decides the picture. `index.ts` finds the two nearest sections, places the
camera between them, stands 288 copies of one blade (192 on a phone) and draws them. The blade is the
exact chevron of the TLB mark.

- `layouts.ts` ways to stand the blades, `scenes.ts` what each section looks like
- `renderer.ts` and `shaders.ts` the graphics card, `words.ts` THINK, LEARN and BUILD
- `src/lib/stage.ts` is the only connection between React and the engine

The page is complete without it. Without WebGL2, on machines that stay below about 14 frames a second,
or with `?still` in the address, the page shows the pictures in `public/images/stills/`. If a scene
changes, take those pictures again. With reduced motion, or after **Pause motion**, a picture is drawn
only when something changes.

## Rules for content

Only facts TLB has confirmed. No invented clients, results, quotes or numbers. Drawn interfaces and
simulations are labelled as such.

`node scripts/generate-brand-assets.mjs` redraws the favicons and the share image.
