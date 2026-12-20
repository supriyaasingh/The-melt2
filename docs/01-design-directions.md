# The Melt Society: three design directions

The brief asks for a brand that feels like a premium food campaign, speaks to Gen-Z, and still sells product. Below are three directions that could each carry the brand on their own, followed by the direction we chose and why.

---

## Direction A: "Molten Noir"

*A dark, cinematic film poster for chocolate.*

| | |
|---|---|
| **Mood** | Late-night patisserie, film-noir light, glossy close-ups |
| **Colour** | Cocoa Black `#120905` · Ganache `#2A140B` · Cream `#F4E7D4` · Burnt Gold `#C9893A` |
| **Type** | High-contrast editorial serif (Instrument Serif) set huge, with a quiet sans for UI |
| **Hero** | A single bomb hangs in darkness under one hard key light. Slow rotation and nothing else. |
| **Layout** | Very wide margins, centred compositions, lots of black space |
| **Strength** | Instantly premium and photographs beautifully |
| **Risk** | Can read as "luxury chocolatier #47". Too polite for Gen-Z, and the brand voice ("WARNING: MAY CAUSE SERIOUS CRAVINGS") fights it. |

## Direction B: "Sugar Riot"

*Gen-Z maximalism: stickers, warning tape, clashing colour.*

| | |
|---|---|
| **Mood** | Streetwear drop meets candy shop. Loud and collectible. |
| **Colour** | Hot Fudge `#3B1A0E` · Bubblegum `#FF5FA2` · Acid Lime `#D4FF3A` · Sky `#7FD3FF` · Paper `#FFF8EE` |
| **Type** | Ultra-bold variable grotesk, stretched and squashed, with stickers and marquee tickers |
| **Hero** | The bomb crashes into the screen behind spinning "WARNING" tape, with sprinkles everywhere |
| **Layout** | Collage, rotated cards and dense overlapping elements |
| **Strength** | Very memorable and shareable. Fits the brand's humour. |
| **Risk** | The product stops looking indulgent and starts looking like a toy. Hard to keep checkout and admin calm. Dates quickly. |

## Direction C: "Cocoa Lab"

*Experimental and diagrammatic: chocolate as a precise craft.*

| | |
|---|---|
| **Mood** | Specimen sheets, technical annotation, an archive of the process |
| **Colour** | Paper `#EFE9DF` · Ink `#1B1410` · Signal Orange `#FF5B14` · Graphite `#8B8178` |
| **Type** | Monospace labels, thin grotesk display, tabular numbers |
| **Hero** | An exploded-view diagram of the bomb (shell, cocoa, marshmallow) with callouts that draw on scroll |
| **Layout** | Strict modular grid, data-led, lots of hairlines |
| **Strength** | Smart and distinctive. Gives a lot of trust in the craft. |
| **Risk** | Cold. Nobody craves a diagram. |

---

## Chosen direction: "HOT FUDGE NOIR" (A at the core, B in the voice, C in the details)

None of the three is right on its own. The brand needs:

* **A's appetite.** Chocolate has to look molten, glossy and lit like an ad, which means dark grounds and warm light. Food on dark backgrounds reads as indulgent. Food on white reads as a catalogue.
* **B's mischief.** The headline is literally a warning label, so the brand voice comes from warning tape, sticker badges and kinetic type. These are used as *accents*, never as the background.
* **C's precision.** Mono annotations, numbered chapters and floating product callouts make the craft feel real, and they give the layout its editorial structure.

### Colour system

| Token | Hex | Role |
|---|---|---|
| `--cocoa-950` | `#0E0704` | Deepest ground (hero, footer) |
| `--cocoa-900` | `#1A0D07` | Primary dark ground |
| `--cocoa-700` | `#3A1E10` | Raised dark surfaces |
| `--ganache` | `#5B2E16` | Warm mid-tone, chocolate itself |
| `--cream` | `#F5E9D7` | Primary light ground and text on dark |
| `--paper` | `#FBF4EA` | Editorial light sections |
| `--caramel` | `#FF7A1A` | **Signal colour**: CTAs and the "heat" |
| `--gold` | `#D9A441` | Premium accents, dark-chocolate world |
| `--ruby` | `#FF4F8B` | Gen-Z accent: stickers, special editions |
| `--tape` | `#FFC93C` | Warning tape only |
| `--espresso` | `#2B1A12` / `--crema` `#C8925A` | Coffee world |

Rules: caramel is the only colour used for primary CTAs. Ruby and tape are kept to small moments (at most one sticker per view). Contrast is AA or better for all body text: cream on cocoa-900 is 15.4:1, and cocoa-900 on caramel is 6.9:1.

### Typography

| Role | Face | Use |
|---|---|---|
| Display | **Bricolage Grotesque** (variable: weight, width, optical size) | Giant headlines, tightly tracked, animated with the width and weight axes for "melting" type |
| Editorial | **Instrument Serif** (italic) | Emotional words inside headlines ("*obsession*"), pull quotes, founder story |
| Annotation | **JetBrains Mono** | Labels, chapter numbers, prices, product specs |
| Handwritten | **Caveat** | Founder notes and margin scribbles only |

The scale is fluid with `clamp()`: display runs from 56px on mobile to 220px on desktop, and body copy from 16px to 19px.

### Signature devices (what makes it recognisable)

1. **The Drip.** Every major boundary melts. Section edges use an SVG drip mask instead of a straight line.
2. **Warning tape.** A tilted ticker that carries the brand voice, used where sections cross.
3. **Mono callouts.** Hairline leader lines pointing at product details, like an ad layout.
4. **Serif italic switch.** One word in each headline switches to Instrument Serif italic.
5. **Chapter numbering.** `01 / 05` mono counters give the long scroll an editorial rhythm.

### Hero concept

A pinned, three-act 3D sequence (Three.js), driven by scroll:

1. **Arrive.** The bomb drops in, a caramel coat melts down its sides, and a glossy puddle spreads below it.
2. **Crack.** The shell splits along a jagged seam, the top half lifts and tilts, and the molten core and marshmallows glow inside.
3. **Dive.** The camera pushes into the core, and the screen floods with chocolate that becomes the product section's background.

A static, pre-rendered still of the same scene is the poster image. It covers LCP, devices without WebGL, and visitors who prefer reduced motion.

### Layout approach

Every section gets its own composition:

* Hero: a 3D stage with layered type in front of and behind the object
* Tape: a diagonal ticker band
* Product worlds: full-viewport category scenes with a horizontal pinned scroll on desktop and swipe stories on mobile
* Configurator: split screen, with a live 3D preview and controls
* Ritual: kinetic type that grows word by word
* Founders: a magazine spread with an organic photo mask and handwritten annotations
* Gifting: an asymmetric box builder
* Footer: a giant melting wordmark
