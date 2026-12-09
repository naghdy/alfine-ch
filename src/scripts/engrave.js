// The engraving, driven by the scroll. One requestAnimationFrame loop reads
// each scene's progress and writes CSS custom properties; the stylesheet does
// the drawing. With reduced motion every scene simply shows its end state
// (no pinning), and the panorama can be scrolled sideways by hand.

const root = document.documentElement;
const plate = document.querySelector('[data-plate]');
const pano = document.querySelector('[data-pano]');
const contact = document.querySelector('[data-contact]');
if (!plate && !pano && !contact) return;

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const range = (v, a, b) => clamp((v - a) / (b - a));
const easeOut = (t) => 1 - (1 - t) ** 3;
const smooth = (t) => t * t * (3 - 2 * t);

/** 0 at the top of a pinned section, 1 when its pin lets go. */
const pinProgress = (el) => {
  const r = el.getBoundingClientRect();
  const travel = r.height - window.innerHeight;
  return travel > 0 ? clamp(-r.top / travel) : r.top < 0 ? 1 : 0;
};

/* ---------------------------------------------------------------- labels */

// Place the panorama's names at their summits (as custom properties, which the
// Content-Security-Policy allows from script).
const track = pano?.querySelector('[data-pano-track]');
const stage = track?.parentElement;
const labels = pano ? [...pano.querySelectorAll('[data-pano-label]')] : [];
for (const li of labels) {
  li.style.setProperty('--x', li.dataset.xPct);
  li.style.setProperty('--y', li.dataset.yPct);
}
pano?.classList.add('is-placed');

const bearingEl = pano?.querySelector('[data-pano-bearing]');
const az0 = Number(pano?.dataset.az0 || 0);
const az1 = Number(pano?.dataset.az1 || 0);
const german = root.lang === 'de';
const winds = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
const wind = (deg) => {
  const w = winds[Math.round(deg / 22.5) % 16];
  return german ? w.replace(/E/g, 'O') : w;
};

/* ------------------------------------------------------------------ loop */

let queued = false;
let lastBearing = '';

const frame = () => {
  queued = false;
  const motion = !reduce.matches;

  if (plate && motion) {
    const p = pinProgress(plate);
    plate.style.setProperty('--print', smooth(range(p, 0.03, 0.52)).toFixed(4));
    plate.style.setProperty('--push', easeOut(range(p, 0.58, 1)).toFixed(4));
  }

  if (pano && track && stage) {
    const stageW = stage.clientWidth;
    const trackW = track.offsetWidth;
    const span = Math.max(0, trackW - stageW);
    let offset;
    if (motion) {
      const x = smooth(range(pinProgress(pano), 0.06, 0.9));
      offset = span * x;
      track.style.transform = `translate3d(${(-offset).toFixed(1)}px, 0, 0)`;
    } else {
      offset = stage.scrollLeft;
    }
    // A name draws in as its summit comes in from the right, and stays.
    for (const li of labels) {
      const pos = Number(li.dataset.x) * trackW - offset;
      li.style.setProperty('--on', motion ? easeOut(range(stageW * 0.92 - pos, 0, stageW * 0.18)).toFixed(3) : '1');
    }
    if (bearingEl && trackW) {
      const az = az0 + ((offset + stageW / 2) / trackW) * (az1 - az0);
      const text = `${Math.round(az)}° ${wind(az)}`;
      if (text !== lastBearing) {
        bearingEl.textContent = text;
        lastBearing = text;
      }
    }
  }

  if (contact && motion) {
    const r = contact.getBoundingClientRect();
    const vh = window.innerHeight;
    contact.style.setProperty('--sign', easeOut(range(vh - r.top, vh * 0.15, vh * 0.95)).toFixed(4));
  }
};

const queue = () => {
  if (!queued) {
    queued = true;
    window.requestAnimationFrame(frame);
  }
};

/* ----------------------------------------------------------------- modes */

const apply = () => {
  const motion = !reduce.matches;
  root.classList.toggle('is-engraved', motion);
  if (!motion && track) track.style.transform = '';
  // The stage only scrolls by hand when the view is not pinned.
  if (stage) stage.tabIndex = motion ? -1 : 0;
  queue();
};

reduce.addEventListener('change', apply);
window.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
stage?.addEventListener('scroll', queue, { passive: true });
apply();

// The ridgelines ink themselves in once, at load, far to near.
if (plate && !reduce.matches) {
  plate.classList.add('is-inking');
  window.setTimeout(() => plate.classList.remove('is-inking'), 4000);
}
