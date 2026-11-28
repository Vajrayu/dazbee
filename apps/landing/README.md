# Landing page

The marketing site at dazbee.com: one static page built with Vite (plain JavaScript, no framework), with its privacy and terms pages. It is separate from the app (`apps/web`).

```sh
pnpm install
pnpm dev --filter @dazbee/landing      # http://localhost:3100
pnpm --filter @dazbee/landing build    # static files in apps/landing/dist/
pnpm --filter @dazbee/landing preview  # serve dist/ on http://localhost:3100
```

## Deploy

dazbee.com is a Cloudflare Pages site uploaded by hand: build, then upload `dist/`. Nothing in CI or `deploy/` serves it.

## Layout

```
index.html          the page, its sections in order: hero (tree into the laptop), see it, one brief in (film),
                    pick a buyer / pick a size, try it, how it works, agencies, pricing, questions, closing
privacy/, terms/    the privacy and terms pages, built beside the page (vite.config.js)
src/main.js         entry: styles, nav, how it works, the founding form's checks, and each section's script
src/hero.js         the opening: the tree photo zooms into the laptop, whose screen is the live app markup
                    warped onto it (matrix3d); buyer tags hang from the tree and fly into the laptop
src/scene.js        the hero photos and where each one's laptop screen and tag spots sit, in the photo's pixels;
                    ?scene=<name> previews another photo
src/film.js         "One brief in": a short film of the product, drawn in code, in chapters
src/studio.js       "Pick a buyer, pick a size": every buyer's concept in every ad size (CONCEPTS lives here)
src/try.js, tryset.js, cad.js   "Try it": the brief form and the ready-made concepts it shows
src/brand.js        a brand typed in Try it replaces the example brand everywhere on the page
src/alive.js        small touches: the headline rises on load, buttons lean to the pointer, a scroll line
src/*.css           base.css holds the tokens; bold.css, v62.css and v63.css are later layers, loaded in that order
public/             served as is: fonts (Host Grotesk, Geist Mono), the hero photos (v6/scene), the example
                    brand's ad images (v6/brimble), favicon, icon, share image, site.css for privacy/terms
```

The try-out shows ready-made concepts; nothing is generated live. The founding-pricing form and the sign-up card check their fields but do not send anything yet.

## Rules for the page

- Example brands are made up (Brimble). No competitor names.
- Prices on the page are placeholders until pricing is set.
- Fonts in `public/fonts` are open licence (Host Grotesk and Geist Mono, OFL). Don't add a font file whose licence forbids a public repository.
