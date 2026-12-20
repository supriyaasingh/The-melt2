# The Melt Society

Hand-made hot chocolate bombs, by four friends.

The storefront is built design-first: the visual system comes before the backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check + production build → dist/
```

| Route | What it is |
|---|---|
| `/` | The homepage: 3D hero, product worlds, configurator, ritual, founders, gifting |
| `/admin` | Admin dashboard: overview, orders, inventory (uses **demo data**) |
| `/directions` | The three design directions and the chosen one |
| `/studio` | Internal renderer used to make product stills (not linked) |

## Design

* Directions, rationale, tokens and type: [`docs/01-design-directions.md`](docs/01-design-directions.md)
* Design tokens: `src/styles/global.css`

## How it's built

* **3D.** Plain Three.js in `src/three/BombStage.ts`. It is fully procedural (no model or texture downloads): a glossy shell, a coat that melts in rounded drips, a crack seam, a molten core with marshmallows and steam, and a custom softbox studio environment. The chunk is lazy-loaded, rendering pauses when it's off-screen, and it falls back to a still image when WebGL is unavailable or `prefers-reduced-motion` is set.
* **Motion.** GSAP ScrollTrigger runs the scroll story and the pinned horizontal shop. Lenis handles smooth scrolling, and Framer Motion handles UI micro-interactions. All three respect reduced motion.
* **Product stills.** `public/img/products/*.webp` are rendered from the same 3D scene:
  `npm run dev`, then `node scripts/render-products.cjs`. **Swap them for real product photography** by keeping the same filenames.
* **Founder photos.** These are cropped from the founders' real group photo (`assets-src/founders-group.webp`) by `npm run founders`.

## Content to fill in

* `src/content/founders.ts`: each founder's **name** (left blank on purpose), role and note.
* `src/content/products.ts`: names, prices and copy are placeholder catalogue content.
* Founder story copy in `src/sections/Founders.tsx`.

## Not built yet (next phases)

Product detail pages, checkout and payments, the backend and orders API, and real auth for `/admin`.
