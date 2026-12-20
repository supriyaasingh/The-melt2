/** Visual recipe for a bomb. Shared by the hero, the configurator and the still renderer. */
export type Topping = 'marshmallow' | 'sprinkles' | 'beans' | 'gold' | 'dust' | 'none';

export interface BombVariant {
  shell: string; // shell colour (sRGB hex)
  shellRoughness: number;
  inner: string; // colour of the shell's inside wall
  coat: string | null; // drizzle / coat that melts down
  coatRoughness: number;
  coatMetal?: number;
  filling: string; // molten core
  glow: string; // emissive heat inside the core
  topping: Topping;
  toppingColors: string[];
  floaters: 'marshmallow' | 'beans' | 'none'; // what bobs in the molten core
}

export const VARIANTS: Record<string, BombVariant> = {
  classic: {
    shell: '#3a1a0b', shellRoughness: 0.24, inner: '#5a2c14',
    coat: '#8a4a1e', coatRoughness: 0.14,
    filling: '#4a200c', glow: '#ff6a1a',
    topping: 'marshmallow', toppingColors: ['#fff6ea', '#ffe3d1'], floaters: 'marshmallow',
  },
  espresso: {
    shell: '#24120a', shellRoughness: 0.2, inner: '#3e2214',
    coat: '#c98a45', coatRoughness: 0.16,
    filling: '#2a140a', glow: '#ff8a3a',
    topping: 'beans', toppingColors: ['#2a150b'], floaters: 'beans',
  },
  noir: {
    shell: '#33180b', shellRoughness: 0.2, inner: '#4a2412',
    coat: null, coatRoughness: 0.2,
    filling: '#1f0d05', glow: '#ff5a10',
    topping: 'gold', toppingColors: ['#e7b44f'], floaters: 'none',
  },
  ruby: {
    shell: '#b03f62', shellRoughness: 0.34, inner: '#d47592',
    coat: '#fff1e2', coatRoughness: 0.25,
    filling: '#5a1e22', glow: '#ff4f8b',
    topping: 'sprinkles', toppingColors: ['#ffc93c', '#7fd3ff', '#fff6ea', '#ff7a1a'], floaters: 'marshmallow',
  },
  winter: {
    shell: '#e6d3b6', shellRoughness: 0.4, inner: '#f3e6d2',
    coat: '#b0202e', coatRoughness: 0.2,
    filling: '#43200e', glow: '#ff7a1a',
    topping: 'sprinkles', toppingColors: ['#ffffff', '#d23040', '#2f7a4c'], floaters: 'marshmallow',
  },
  mango: {
    shell: '#eaa23a', shellRoughness: 0.34, inner: '#ffd27a',
    coat: '#fff1e2', coatRoughness: 0.24,
    filling: '#5a2a0e', glow: '#ffae2a',
    topping: 'dust', toppingColors: ['#ffe9a8'], floaters: 'marshmallow',
  },
  diwali: {
    shell: '#2a1208', shellRoughness: 0.2, inner: '#4a2412',
    coat: '#e3a83c', coatRoughness: 0.12, coatMetal: 0.55,
    filling: '#3a1a0a', glow: '#ffb020',
    topping: 'gold', toppingColors: ['#f1c35a'], floaters: 'marshmallow',
  },
  hazelnut: {
    shell: '#6b3a1c', shellRoughness: 0.22, inner: '#8a5230',
    coat: '#2a120a', coatRoughness: 0.16,
    filling: '#4a2410', glow: '#ff7a1a',
    topping: 'dust', toppingColors: ['#c8925a'], floaters: 'marshmallow',
  },
};

export type VariantKey = keyof typeof VARIANTS;
