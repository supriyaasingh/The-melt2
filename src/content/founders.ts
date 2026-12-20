/**
 * Founder profiles. The portraits are cropped from the founders' own group photo
 * (assets-src/founders-group.webp → scripts/founders.mjs).
 *
 * TODO(founders): add each founder's real name, role and line. Until a name is set the
 * profile shows the role only — nothing is invented about real people.
 */
export interface Founder {
  img: string;
  name?: string;
  role: string;
  note: string; // handwritten annotation (editable)
  favourite: string;
  shape: 'blob' | 'arch' | 'drip' | 'circle';
}

export const FOUNDERS: Founder[] = [
  { img: '/img/founders/f1.webp', role: 'Chief Taste-Tester', note: 'quality control (eats the rejects)', favourite: 'Classic Lava', shape: 'blob' },
  { img: '/img/founders/f2.webp', role: 'Head of Drizzle', note: 'has never met a drip worth skipping', favourite: 'Ruby Crush', shape: 'arch' },
  { img: '/img/founders/f3.webp', role: 'Tempering Nerd', note: 'owns 3 thermometers. uses 4.', favourite: 'Noir 70', shape: 'drip' },
  { img: '/img/founders/f4.webp', role: 'Chaos Coordinator', note: 'took this selfie, runs the show', favourite: 'Espresso Detonator', shape: 'circle' },
];
