#!/usr/bin/env node
/**
 * Writes line drawings of the real view south from Zug (from src/data/skyline.json)
 * for use as structure references when generating the engraved artwork:
 *
 *   node tools/engrave-reference.mjs <out-dir>
 *
 * Produces hero.svg (21:9) and panorama.svg (4:1): black ridgelines and the
 * horizon on warm paper. Render them to PNG with any browser.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { engraving } from '../src/templates/terrain.mjs';
import { views } from '../src/templates/views.mjs';

const out = process.argv[2] || '_reference';
mkdirSync(out, { recursive: true });

for (const [name, view] of Object.entries(views)) {
  const e = engraving(view);
  const bands = e.bands
    .map((b) => `<path d="${b.shape}" fill="#f4f0e8"/><path d="${b.ridge}" fill="none" stroke="#1b2230" stroke-width="${2 + b.i * -0.3}"/>`)
    .join('');
  writeFileSync(
    join(out, `${name}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${e.W} ${e.H}" width="${e.W}" height="${e.H}"><rect width="100%" height="100%" fill="#f4f0e8"/>${bands}<path d="M0 ${e.hy}H${e.W}" stroke="#1b2230" stroke-width="2"/></svg>\n`,
  );
  console.log(`✓ ${name}.svg ${e.W}x${e.H}`);
}
