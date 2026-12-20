import type { VariantKey } from '../three/variants';

export type CategoryKey = 'bombs' | 'coffee' | 'dark' | 'special' | 'seasonal';

export interface Product {
  id: string;
  name: string;
  category: CategoryKey;
  price: number; // INR
  variant: VariantKey;
  tagline: string;
  notes: string[];
  badge?: string;
  edition?: string;
  season?: SeasonKey;
}

export type SeasonKey = 'winter' | 'festive' | 'summer';

/** Placeholder catalogue: names, prices and copy are editable demo content. */
export const PRODUCTS: Product[] = [
  { id: 'classic-lava', name: 'Classic Lava', category: 'bombs', price: 249, variant: 'classic', tagline: 'The original meltdown.', notes: ['Milk chocolate', 'Cocoa core', 'Mini marshmallows'], badge: 'Bestseller' },
  { id: 'hazel-havoc', name: 'Hazel Havoc', category: 'bombs', price: 279, variant: 'hazelnut', tagline: 'Nutty, toasty, dangerous.', notes: ['Hazelnut praline', 'Dark drizzle', 'Cocoa dust'] },
  { id: 'ruby-crush', name: 'Ruby Crush', category: 'bombs', price: 299, variant: 'ruby', tagline: 'Pink on the outside. Molten inside.', notes: ['Ruby-style shell', 'White drizzle', 'Sprinkle storm'], badge: 'New' },

  { id: 'espresso-detonator', name: 'Espresso Detonator', category: 'coffee', price: 289, variant: 'espresso', tagline: 'A double shot, wrapped in dark chocolate.', notes: ['Espresso core', 'Caramel drizzle', 'Roasted beans'], badge: 'Wakes you up' },
  { id: 'caramel-macchiato', name: 'Caramel Macchiato', category: 'coffee', price: 299, variant: 'classic', tagline: 'Café order, but make it a bomb.', notes: ['Coffee', 'Salted caramel', 'Milk chocolate'] },
  { id: 'midnight-mocha', name: 'Midnight Mocha', category: 'coffee', price: 289, variant: 'noir', tagline: 'For the 2 a.m. deadline.', notes: ['Dark mocha', 'Cocoa nibs', 'Gold flecks'] },

  { id: 'noir-70', name: 'Noir 70', category: 'dark', price: 329, variant: 'noir', tagline: 'Seventy percent serious.', notes: ['70% dark', 'Bitter-sweet', 'Gold leaf'] },
  { id: 'noir-sea-salt', name: 'Noir Sea Salt', category: 'dark', price: 339, variant: 'noir', tagline: 'Salt, smoke and silence.', notes: ['Dark chocolate', 'Flaked salt', 'Long finish'] },

  { id: 'ruby-riot', name: 'Ruby Riot', category: 'special', price: 399, variant: 'ruby', tagline: 'Numbered. Loud. Gone soon.', notes: ['Collector box', 'Ruby-style shell', 'Confetti core'], edition: 'No. 07 / 250' },
  { id: 'gold-rush', name: 'Gold Rush', category: 'special', price: 449, variant: 'diwali', tagline: 'Edible gold. Zero chill.', notes: ['Gold-dusted shell', 'Caramel core', 'Foil box'], edition: 'No. 12 / 150' },
  { id: 'hazel-heist', name: 'Hazel Heist', category: 'special', price: 379, variant: 'hazelnut', tagline: 'Stolen from a praline dream.', notes: ['Hazelnut', 'Dark drizzle', 'Crunch'], edition: 'No. 03 / 300' },

  { id: 'candy-cane-crush', name: 'Candy Cane Crush', category: 'seasonal', price: 319, variant: 'winter', tagline: 'Snow day, sorted.', notes: ['White chocolate', 'Peppermint', 'Festive sprinkles'], season: 'winter' },
  { id: 'diwali-gold', name: 'Diwali Gold', category: 'seasonal', price: 349, variant: 'diwali', tagline: 'Lights, sparkle, melt.', notes: ['Kesar & cardamom', 'Gold drizzle', 'Festive box'], season: 'festive' },
  { id: 'mango-melt', name: 'Mango Melt', category: 'seasonal', price: 299, variant: 'mango', tagline: 'Summer, liquefied.', notes: ['Mango white chocolate', 'Cocoa core', 'Sunshine dust'], season: 'summer' },
];

export const byCategory = (c: CategoryKey) => PRODUCTS.filter((p) => p.category === c);
export const productImg = (variant: string, cracked = false, w: 600 | 900 = 900) => `/img/products/${variant}${cracked ? '-cracked' : ''}-${w}.webp`;
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
