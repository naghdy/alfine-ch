/**
 * Page bodies: the single page (one per language) and the 404 page.
 *
 * The page is four scenes of one engraving of the view south from Zug:
 *  - the plate (hero): the real ridgelines ink themselves, the engraving is
 *    printed under a moving roller as you scroll, then the view draws you in;
 *  - about: plain paper, the Zugerberg's contour lines drawing behind it;
 *  - the view: a pinned panorama that turns from the Zugerberg to Pilatus as
 *    you scroll, naming each summit as it passes the middle;
 *  - contact: a night band whose brass skyline signs itself across the page.
 * Every effect is decoration on top of content that reads without it.
 */
import { anchor, emailLink, esc, svg } from './partials.mjs';
import { layout } from './layout.mjs';
import { engraving } from './terrain.mjs';
import { views } from './views.mjs';

const plateArt = engraving(views.hero);
const panoArt = engraving(views.panorama);

// Far to near: which bands share a depth group in the plate.
const depthOf = (i) => (i >= 4 ? 'far' : i >= 2 ? 'mid' : 'near');

/** The vector drawing of the plate: paper shapes, hatching and the ridgelines that ink in. */
function plateSvg() {
  const { W, H, hy, bands } = plateArt;
  const groups = { far: [], mid: [], near: [] };
  for (const b of bands) {
    groups[depthOf(b.i)].push(
      `<path class="band__shape" d="${b.shape}"/><path class="band__hatch band__hatch--${depthOf(b.i)}" d="${b.shape}"/><path class="band__ridge" pathLength="1" d="${b.ridge}"/>`,
    );
  }
  return `<svg class="plate__lines" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false">
            <defs>
              <pattern id="hatch-far" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><path d="M0 4.5H9" stroke="#a8844f" stroke-opacity=".32" stroke-width=".8"/></pattern>
              <pattern id="hatch-mid" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)"><path d="M0 3H6" stroke="#59606c" stroke-opacity=".32" stroke-width=".8"/></pattern>
              <pattern id="hatch-near" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(52)"><path d="M0 2.25H4.5" stroke="#1b2230" stroke-opacity=".34" stroke-width=".8"/></pattern>
            </defs>
            <g class="band band--far" data-depth="far">${groups.far.join('')}</g>
            <g class="band band--mid" data-depth="mid">${groups.mid.join('')}</g>
            <g class="band band--near" data-depth="near">${groups.near.join('')}</g>
            <path class="plate__horizon" pathLength="1" d="M0 ${hy}H${W}"/>
          </svg>`;
}

function plate(ctx) {
  const h = ctx.t.hero;
  const { W, H } = plateArt;
  return `<section class="plate" id="top" aria-labelledby="hero-title" data-plate>
        <div class="plate__pin">
          <div class="plate__text">
            <h1 class="plate__title" id="hero-title" data-split>${esc(h.heading)}</h1>
            <p class="plate__lead" data-reveal>${esc(h.lead)}</p>
            <p class="plate__actions" data-reveal><a class="button" href="#contact">${esc(h.cta)}</a></p>
          </div>
          <div class="plate__art" data-plate-art>
            ${plateSvg()}
            <img class="plate__ink" src="/assets/images/engraving/plate.jpg" width="${W}" height="${H}" alt="" decoding="async" fetchpriority="high">
            <span class="plate__roller" aria-hidden="true"></span>
          </div>
        </div>
      </section>`;
}

function about(ctx) {
  const a = ctx.t.about;
  const focus = a.focus
    .map(
      (f) => `<div class="focus" data-reveal>
              <h3 class="focus__title">${esc(f.title)}</h3>
              <p>${esc(f.text)}</p>
            </div>`,
    )
    .join('');
  return `<section class="about" id="about" aria-labelledby="about-title">
        <figure class="topo" data-topo aria-hidden="true">${svg.contours}</figure>
        <div class="about__inner">
          <h2 class="title" id="about-title" data-split>${esc(a.heading)}</h2>
          <span class="rule" data-reveal aria-hidden="true"></span>
          <p class="about__lead" data-reveal>${esc(a.lead)}</p>
          <div class="focus-pair">${focus}</div>
        </div>
      </section>`;
}

function view(ctx) {
  const v = ctx.t.view;
  const { W, H, hy, marks } = panoArt;
  const pct = (n, d) => `${((n / d) * 100).toFixed(2)}%`;
  // Where each name sits on the panorama, as fractions of its width and height.
  const spots = {
    ...Object.fromEntries(Object.entries(marks).map(([k, m]) => [k, { x: m.x, y: m.y, az: m.az, up: true }])),
    lake: { x: W * 0.44, y: hy + (H - hy) * 0.2, az: views.panorama.az0 + 0.44 * (views.panorama.az1 - views.panorama.az0), up: false },
  };
  const labels = Object.entries(v.labels)
    .map(([key, name]) => {
      const s = spots[key];
      return `<li class="pano__label${s.up ? '' : ' pano__label--below'}" data-pano-label data-x="${(s.x / W).toFixed(4)}" data-x-pct="${pct(s.x, W)}" data-y-pct="${pct(s.y, H)}"><span class="pano__name">${esc(name)}</span></li>`;
    })
    .join('');
  const az0 = views.panorama.az0;
  const az1 = views.panorama.az1;
  return `<section class="pano" id="view" aria-labelledby="view-title" data-pano data-az0="${az0}" data-az1="${az1}">
        <div class="pano__pin">
          <div class="pano__head">
            <h2 class="title title--small" id="view-title" data-split>${esc(v.heading)}</h2>
            <p class="pano__text" data-reveal>${esc(v.text)}</p>
          </div>
          <div class="pano__stage" tabindex="0" role="region" aria-labelledby="view-title">
            <div class="pano__track" data-pano-track>
              <img class="pano__ink" src="/assets/images/engraving/panorama.jpg" width="${W}" height="${H}" alt="" loading="lazy" decoding="async">
              <p class="visually-hidden">${esc(v.labelsIntro)}</p>
              <ul class="pano__labels">${labels}</ul>
            </div>
          </div>
          <p class="pano__bearing" aria-hidden="true"><span class="pano__bearing-label">${esc(v.bearingLabel)}</span> <span data-pano-bearing>${Math.round((az0 + az1) / 2)}° S</span></p>
        </div>
      </section>`;
}

/** One brass line along the whole skyline, for the contact band. */
function signaturePath() {
  const { W, hy } = plateArt;
  // The nearest band carries the outline of everything nearer the horizon;
  // the full skyline is the highest point of any band at each x.
  const pts = new Map();
  for (const b of plateArt.bands) {
    for (const [, x, y] of b.ridge.matchAll(/([\d.]+) ([\d.]+)/g)) {
      const k = Number(x);
      pts.set(k, Math.min(pts.get(k) ?? hy, Number(y)));
    }
  }
  const sorted = [...pts.entries()].sort((a, b) => a[0] - b[0]);
  return { d: `M${sorted.map(([x, y]) => `${x} ${y}`).join('L')}`, W, hy };
}

function contact(ctx) {
  const c = ctx.t.contact;
  const sig = signaturePath();
  return `<section class="contact" id="contact" aria-labelledby="contact-title" data-contact>
        <svg class="contact__line" viewBox="0 ${Math.round(sig.hy * 0.05)} ${sig.W} ${Math.round(sig.hy * 1.02)}" preserveAspectRatio="xMidYMax meet" aria-hidden="true" focusable="false"><path pathLength="1" d="${sig.d}"/></svg>
        <div class="contact__inner">
          <h2 class="title" id="contact-title" data-split>${esc(c.heading)}</h2>
          <p class="contact__intro" data-reveal>${esc(c.intro)}</p>
          <p class="contact__email" data-reveal>${emailLink(ctx.site.email)}</p>
          <p class="contact__place" data-reveal>${esc(c.locationValue)}</p>
        </div>
      </section>`;
}

export function homePage(ctx) {
  const body = [plate(ctx), about(ctx), view(ctx), contact(ctx)].map((s) => `      ${s}`).join('\n');
  return layout(ctx, { body, bodyClass: 'page-home' });
}

/** One bilingual 404 page (GitHub Pages serves a single /404.html). */
export function notFoundPage(ctx, other) {
  const block = (t, level) => `<div class="lost__block" lang="${t.lang}">
            <h${level} class="lost__title">${esc(t.notFound.heading)}</h${level}>
            <p>${esc(t.notFound.text)}</p>
            <p><a class="button" href="${t.paths.home}">${esc(t.ui.backToHome)}</a></p>
          </div>`;
  const body = `      <section class="lost" aria-labelledby="lost-title">
        <div class="lost__inner">
          ${block(ctx.t, 1).replace('class="lost__title"', 'class="lost__title" id="lost-title"')}
          ${block(other, 2)}
        </div>
      </section>`;
  return layout(ctx, { body, bodyClass: 'page-404', indexable: false });
}

export { anchor };
