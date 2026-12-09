/**
 * The two framings of the engraved view. The plates in
 * src/assets/images/engraving/ were generated (Nano Banana 3, through
 * Antigravity) over line drawings of the real skyline in these framings
 * (tools/engrave-reference.mjs), so the vector ridgelines, the label
 * positions and the plates line up.
 */
export const views = {
  // The hero plate (16:9): the Zugerberg's flank to just past Pilatus.
  hero: { W: 2100, H: 1181, hy: 797, az0: 172.5, az1: 237.2, ex: 2.5 },
  // The panorama the "view" section turns across: azimuth 150° to 248°,
  // cropped to the band the plate occupies (panorama.jpg is 1344 x 406).
  panorama: { W: 4000, H: 1208, hy: 988, az0: 150, az1: 248, ex: 2.3 },
};
