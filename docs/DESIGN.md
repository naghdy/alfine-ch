# Design decisions and assumptions

## Design

- **Idea:** one engraving of the view south from Zug's lakefront (the Zugerberg on the left, the Rigi, the Bernese Alps low on the horizon, Pilatus on the right), printed on warm paper. The page is short: a hero, a short About, the view, and contact. Everything else serves the lake.
- **Real terrain:** the skyline is not invented. `tools/terrain/` samples open elevation data along lines of sight from the lakefront by the old town (47.1658 N, 8.5128 E) and records the highest visible angle in each direction, in five distance bands (`src/data/skyline.json`). That gives the true outline of the view: the Zugerberg's flank, the Rigi (12 km), Pilatus (29 km) and the Eiger, Mönch and Jungfrau (76 to 82 km). The contour map behind About (40 m interval) is the Zugerberg itself.
- **The engravings:** the two plates (`src/assets/images/engraving/`) were generated with Nano Banana 3 through Antigravity, each from a line drawing of the real ridgelines as its reference, so the peaks sit where the data puts them. `tools/engrave-reference.mjs` writes those reference drawings from `src/templates/views.mjs`, which also sets the framing the page uses to line up the vector ridgelines and the summit names with the plates.
- **1. The plate (hero):** on load, the real ridgelines ink themselves in, far to near, with hatching for each depth. As you scroll, a brass roller sweeps left to right and prints the engraving over the sketch; then the headline lifts away and the view draws you in toward the lake. The section is pinned for 2.5 screens.
- **2. About:** a short statement and two areas of focus over the Zugerberg's contour lines, which draw themselves in as you pass.
- **3. The view:** the page pins and the panorama turns from the Zugerberg to Pilatus as you scroll. A bearing readout follows the centre of the view (in German, O for east), and each summit's name draws in on a brass leader as it comes into view.
- **4. Contact:** the whole skyline signs itself in brass under the email address as you arrive.
- **Motion:** headings rise word by word, everything else is driven by the scroll through CSS custom properties (`--print`, `--push`, `--on`, `--sign`) set by one requestAnimationFrame loop in `src/scripts/engrave.js`. With `prefers-reduced-motion` there is no pinning and no drawing: every scene shows its end state, and the panorama can be scrolled sideways by hand.
- **Palette** (CSS variables in `src/styles/tokens.css` and the top of `engraved.css`): warm paper `#f4f0e8`, ink navy, muted brass as the only accent. The whole page, footer included, stays on the same paper; sections are divided by hairlines.
- **Typography:** Marcellus for headings and the wordmark, Jost for body text, both self-hosted (Latin subset). Metric-adjusted fallbacks avoid layout shift.
- **Without JavaScript:** the printed plate and the panorama show as still images (the panorama scrolls sideways), the summit names are a plain list, and the legal texts still open.

## Technical

- **Plain HTML, CSS and vanilla JS** with a ~150-line Node build script and no dependencies. The ridgelines are drawn into the HTML as SVG at build time. This keeps the build fast, the output fully static and the supply chain empty. Copy lives in one content file per language; templates are small JavaScript functions.
- **One page per language:** English at `/`, German at `/de/`. The Impressum and Privacy policy are `<details>` sections at the foot of each page with ids `impressum` and `privacy`; a link to `#impressum` or `#privacy` opens the right one, so they can be linked directly. Each page has `hreflang` alternates (en, de, x-default to English), its own canonical URL, title, description and Open Graph tags. The language switch keeps your place: it links to the same section in the other language. There is no automatic redirect by browser language.
- **Performance:** the scroll loop only writes custom properties and one transform, and runs only when the page scrolls or resizes. The hero plate (550 KB) is preloaded; the panorama (160 KB) loads lazily. Both plates are 1344 px wide, which is soft on large retina screens; the vector ridgelines on top stay sharp.
- **Security:** strict meta CSP with no `'unsafe-inline'`; scripts set CSS custom properties through the CSSOM, which the CSP allows. Referrer policy `strict-origin-when-cross-origin` (needed for Formspree's domain restriction).
- **Contact:** the page shows the email address only. The Formspree form was taken out in the engraved redesign; the Formspree settings in `site.mjs` and the CSP are unchanged, and the privacy policy still mentions the form.
- **Email address:** written as HTML entities in a normal `mailto:` link. It reads and works normally for people and screen readers, without JavaScript, while defeating naive harvesters.
- **404:** one bilingual page, since GitHub Pages serves a single `404.html`.

## Assumptions

- The company is organised under Swiss law with its seat in Zug and is entered in the Zug commercial register, as the Impressum says. Adjust if not.
- No personal names appear anywhere, including the Impressum. Swiss law requires the provider's identity and address; naming authorised signatories is common but optional, so it is left out. Add it to the content files if you want it.
- The legal texts are a careful starting point, not legal advice. They name GitHub (hosting) and Formspree (form) as processors, both in the USA, and leave the email provider as a placeholder.
- The JSON-LD Organization includes name, URL, email, locality (Zug) and country (CH) as requested, plus a one-line translated description so the German page carries German structured data. Remove `description` in `src/templates/layout.mjs` if you want the strict minimum.
- The engravings are an artistic reading of real terrain. Bearings are true; the vertical scale is exaggerated (2.5x in the hero, 2.3x in the panorama) so the far Alps still read, and the forest, houses and steamer are the image model's invention.
- Terrain data: Mapzen Terrain Tiles via the AWS Open Data registry, which include EU-DEM (Copernicus). Their attribution is in the Impressum in both languages.
- The About section has two areas of focus (property development, investments) and no facts or figures.
- The mailbox recommendation is Namecheap Private Email for simplicity; Infomaniak is named as the Swiss-hosted alternative.
- GitHub Actions uses the action versions from GitHub's current official Pages example (`checkout@v6`, `upload-pages-artifact@v4`, `deploy-pages@v4`). Newer major versions exist and can be adopted later.
- The build uses the Node.js preinstalled on GitHub's Ubuntu runners (Node 20 or later), so no setup step is needed.
