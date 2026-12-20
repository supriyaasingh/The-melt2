import { PRODUCTS } from '../../content/products';

/** Deterministic DEMO data so the dashboard design can be reviewed before the backend exists. */
let seed = 42;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

export type Status = 'new' | 'tempering' | 'packed' | 'shipped' | 'delivered' | 'issue';
export const STATUS: Record<Status, { label: string; icon: string; tone: 'info' | 'warn' | 'good' | 'bad' | 'neutral' }> = {
  new: { label: 'New', icon: '●', tone: 'info' },
  tempering: { label: 'Making', icon: '◐', tone: 'warn' },
  packed: { label: 'Packed', icon: '▣', tone: 'neutral' },
  shipped: { label: 'Shipped', icon: '➜', tone: 'info' },
  delivered: { label: 'Delivered', icon: '✓', tone: 'good' },
  issue: { label: 'Needs attention', icon: '!', tone: 'bad' },
};

const today = new Date(2026, 11, 20);
export const REVENUE = Array.from({ length: 30 }, (_, i) => {
  const d = new Date(today);
  d.setDate(d.getDate() - (29 - i));
  const weekend = d.getDay() === 0 || d.getDay() === 6 ? 1.35 : 1;
  const trend = 1 + i * 0.022;
  return { date: d, value: Math.round((9000 + rnd() * 6000) * weekend * trend) };
});

const NAMES = ['Aanya R.', 'Kabir S.', 'Meera P.', 'Rohan D.', 'Ishita K.', 'Vikram N.', 'Sara M.', 'Dev A.', 'Tara J.', 'Neel B.', 'Zoya H.', 'Arjun T.'];
const CITIES = ['Mumbai', 'Pune', 'Bengaluru', 'Delhi', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad'];
const ST: Status[] = ['new', 'new', 'tempering', 'tempering', 'packed', 'shipped', 'shipped', 'delivered', 'delivered', 'delivered', 'issue'];
export const ORDERS = Array.from({ length: 24 }, (_, i) => {
  const items = 1 + Math.floor(rnd() * 4);
  const p = PRODUCTS[Math.floor(rnd() * PRODUCTS.length)];
  const t = new Date(today.getTime() - i * 37 * 60000 - rnd() * 20 * 60000);
  return {
    id: `TMS-${(4821 - i).toString()}`,
    customer: NAMES[i % NAMES.length],
    city: CITIES[Math.floor(rnd() * CITIES.length)],
    items,
    lead: p.name,
    total: items * p.price + (items * p.price > 999 ? 0 : 79),
    status: ST[Math.floor(rnd() * ST.length)] as Status,
    time: t,
  };
});

export const BY_CATEGORY = [
  { label: 'Hot chocolate bombs', value: 412 },
  { label: 'Coffee bombs', value: 268 },
  { label: 'Seasonal', value: 197 },
  { label: 'Gift boxes', value: 154 },
  { label: 'Special editions', value: 88 },
  { label: 'Dark creations', value: 73 },
];

export const INVENTORY = PRODUCTS.slice(0, 10).map((p, i) => ({ id: p.id, name: p.name, variant: p.variant, stock: [4, 62, 18, 9, 40, 27, 3, 55, 12, 33][i], par: 30, price: p.price }));
