import { useMemo, useState } from 'react';
import { Wordmark } from '../../components/Wordmark';
import { inr, productImg } from '../../content/products';
import { BY_CATEGORY, INVENTORY, ORDERS, REVENUE, STATUS, type Status } from './data';
import { BarList, RevenueChart } from './RevenueChart';
import '../../components/nav.css';
import './admin.css';

type View = 'overview' | 'orders' | 'inventory';
const NAV: { k: View; label: string; icon: string }[] = [
  { k: 'overview', label: 'Overview', icon: '◎' },
  { k: 'orders', label: 'Orders', icon: '☰' },
  { k: 'inventory', label: 'Inventory', icon: '▦' },
];

export default function Admin() {
  const [view, setView] = useState<View>('overview');
  const [menu, setMenu] = useState(false);
  return (
    <div className="adm">
      <aside className={`adm__side ${menu ? 'is-open' : ''}`}>
        <a href="/" className="adm__brand"><Wordmark /></a>
        <p className="adm__k">Studio</p>
        <nav aria-label="Admin">
          {NAV.map((n) => (
            <button key={n.k} className={`adm__nav ${view === n.k ? 'is-on' : ''}`} aria-current={view === n.k ? 'page' : undefined} onClick={() => { setView(n.k); setMenu(false); }}>
              <span aria-hidden>{n.icon}</span>{n.label}
              {n.k === 'orders' && <span className="adm__badge">{ORDERS.filter((o) => o.status === 'new').length}</span>}
            </button>
          ))}
        </nav>
        <div className="adm__side-foot">
          <p className="adm__demo">Demo data. Connect the orders API to go live.</p>
          <a href="/" className="adm-link adm-link--light">← Back to store</a>
        </div>
      </aside>
      <main className="adm__main">
        <header className="adm__top">
          <button className="adm__burger" onClick={() => setMenu((m) => !m)} aria-label="Toggle navigation" aria-expanded={menu}>☰</button>
          <div>
            <p className="adm__eyebrow">Sunday, 20 December 2026</p>
            <h1 className="adm__h">{view === 'overview' ? 'Good morning, melters.' : view === 'orders' ? 'Orders' : 'Inventory'}</h1>
          </div>
        </header>
        {view === 'overview' && <Overview go={setView} />}
        {view === 'orders' && <Orders />}
        {view === 'inventory' && <Inventory />}
      </main>
    </div>
  );
}

function Overview({ go }: { go: (v: View) => void }) {
  const last7 = REVENUE.slice(-7).reduce((s, d) => s + d.value, 0);
  const prev7 = REVENUE.slice(-14, -7).reduce((s, d) => s + d.value, 0);
  const delta = ((last7 - prev7) / prev7) * 100;
  const orders7 = 214;
  const pipeline = (['new', 'tempering', 'packed', 'shipped', 'issue'] as Status[]).map((s) => ({ s, n: ORDERS.filter((o) => o.status === s).length }));
  const low = INVENTORY.filter((i) => i.stock < 10);
  return (
    <div className="adm__grid">
      <section className="card kpi kpi--hero" aria-label="Revenue, last 7 days">
        <p className="card__k">Revenue · last 7 days</p>
        <p className="kpi__v">{inr(last7)}</p>
        <p className={`kpi__d ${delta >= 0 ? 'up' : 'down'}`}><span aria-hidden>{delta >= 0 ? '▲' : '▼'}</span> {Math.abs(delta).toFixed(1)}% vs previous 7 days</p>
      </section>
      <section className="card kpi"><p className="card__k">Orders · 7 days</p><p className="kpi__v">{orders7}</p><p className="kpi__d up"><span aria-hidden>▲</span> 12 vs previous</p></section>
      <section className="card kpi"><p className="card__k">Avg order value</p><p className="kpi__v">{inr(Math.round(last7 / orders7))}</p><p className="kpi__d">Free-shipping threshold {inr(999)}</p></section>
      <section className="card kpi"><p className="card__k">Repeat customers</p><p className="kpi__v">38%</p><p className="kpi__d up"><span aria-hidden>▲</span> 3 pts this month</p></section>

      <section className="card card--wide" aria-labelledby="rev-h">
        <div className="card__head"><h2 id="rev-h">Daily revenue</h2><span className="card__sub">Last 30 days · ₹</span></div>
        <RevenueChart data={REVENUE} />
      </section>

      <section className="card card--side" aria-labelledby="pipe-h">
        <div className="card__head"><h2 id="pipe-h">Kitchen pipeline</h2><button className="adm-link" onClick={() => go('orders')}>All orders →</button></div>
        <ul className="pipe">
          {pipeline.map(({ s, n }) => (
            <li key={s} className={`pipe__row tone-${STATUS[s].tone}`}>
              <span className="pill"><span aria-hidden>{STATUS[s].icon}</span>{STATUS[s].label}</span>
              <span className="pipe__n">{n}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card card--half" aria-labelledby="cat-h">
        <div className="card__head"><h2 id="cat-h">Units sold by category</h2><span className="card__sub">This month</span></div>
        <BarList data={BY_CATEGORY} />
      </section>

      <section className="card card--half" aria-labelledby="low-h">
        <div className="card__head"><h2 id="low-h">Running low</h2><button className="adm-link" onClick={() => go('inventory')}>Inventory →</button></div>
        <ul className="low">
          {low.map((i) => (
            <li key={i.id}>
              <img src={productImg(i.variant, false, 600)} alt="" width={44} height={44} />
              <span className="low__name">{i.name}</span>
              <span className="pill tone-bad"><span aria-hidden>!</span>{i.stock} left</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="card card--full" aria-labelledby="recent-h">
        <div className="card__head"><h2 id="recent-h">Latest orders</h2><button className="adm-link" onClick={() => go('orders')}>View all →</button></div>
        <OrderTable rows={ORDERS.slice(0, 6)} />
      </section>
    </div>
  );
}

function OrderTable({ rows }: { rows: typeof ORDERS }) {
  return (
    <div className="adm-table-wrap">
      <table className="adm-table">
        <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Status</th><th className="num">Total</th><th>Placed</th></tr></thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td className="mono-cell">{o.id}</td>
              <td><strong>{o.customer}</strong><span className="sub">{o.city}</span></td>
              <td>{o.items} × <span className="sub-inline">{o.lead}</span></td>
              <td><span className={`pill tone-${STATUS[o.status].tone}`}><span aria-hidden>{STATUS[o.status].icon}</span>{STATUS[o.status].label}</span></td>
              <td className="num">{inr(o.total)}</td>
              <td className="sub-cell">{o.time.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Orders() {
  const [filter, setFilter] = useState<Status | 'all'>('all');
  const [q, setQ] = useState('');
  const rows = useMemo(() => ORDERS.filter((o) => (filter === 'all' || o.status === filter) && (o.id + o.customer + o.city).toLowerCase().includes(q.toLowerCase())), [filter, q]);
  return (
    <section className="card card--full">
      <div className="filters">
        <div className="seg" role="radiogroup" aria-label="Filter by status">
          {(['all', 'new', 'tempering', 'packed', 'shipped', 'delivered', 'issue'] as const).map((s) => (
            <button key={s} role="radio" aria-checked={filter === s} className={filter === s ? 'is-on' : ''} onClick={() => setFilter(s)}>
              {s === 'all' ? 'All' : STATUS[s].label} <span className="seg__n">{s === 'all' ? ORDERS.length : ORDERS.filter((o) => o.status === s).length}</span>
            </button>
          ))}
        </div>
        <label className="search"><span className="sr-only">Search orders</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search order, customer, city" /></label>
      </div>
      <OrderTable rows={rows} />
      {rows.length === 0 && <p className="empty">No orders match. Maybe they're still melting.</p>}
    </section>
  );
}

function Inventory() {
  return (
    <section className="card card--full">
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead><tr><th>Product</th><th>Stock vs par (30)</th><th className="num">Units</th><th className="num">Price</th><th>State</th></tr></thead>
          <tbody>
            {INVENTORY.map((i) => {
              const tone = i.stock < 10 ? 'bad' : i.stock < 20 ? 'warn' : 'good';
              return (
                <tr key={i.id}>
                  <td><span className="prod"><img src={productImg(i.variant, false, 600)} alt="" width={40} height={40} />{i.name}</span></td>
                  <td><span className="meter"><span style={{ width: `${Math.min(100, (i.stock / 60) * 100)}%` }} /><i style={{ left: '50%' }} /></span></td>
                  <td className="num">{i.stock}</td>
                  <td className="num">{inr(i.price)}</td>
                  <td><span className={`pill tone-${tone}`}><span aria-hidden>{tone === 'bad' ? '!' : tone === 'warn' ? '◐' : '✓'}</span>{tone === 'bad' ? 'Reorder now' : tone === 'warn' ? 'Below par' : 'Healthy'}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
