import { useMemo, useRef, useState } from 'react';
import { inr } from '../../content/products';

type Pt = { date: Date; value: number };
const W = 760, H = 260, P = { l: 56, r: 64, t: 16, b: 30 };
const fmtDay = (d: Date) => d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

/** Single-series revenue line + 10% area wash, hairline grid, crosshair tooltip, table view. */
export function RevenueChart({ data }: { data: Pt[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const max = useMemo(() => Math.ceil(Math.max(...data.map((d) => d.value)) / 10000) * 10000, [data]);
  const x = (i: number) => P.l + (i / (data.length - 1)) * (W - P.l - P.r);
  const y = (v: number) => P.t + (1 - v / max) * (H - P.t - P.b);
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.value).toFixed(1)}`).join('');
  const area = `${line}L${x(data.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`;
  const ticks = [0, max / 4, max / 2, (max * 3) / 4, max];
  const last = data[data.length - 1];
  const avg = data.reduce((s, d) => s + d.value, 0) / data.length;

  const onMove = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const i = Math.round(((px - P.l) / (W - P.l - P.r)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  return (
    <div className="chart">
      <div className="chart__bar">
        <button className="adm-link" onClick={() => setTable((t) => !t)} aria-pressed={table}>{table ? 'View chart' : 'View as table'}</button>
      </div>
      {table ? (
        <div className="adm-table-wrap chart__table">
          <table className="adm-table"><thead><tr><th>Date</th><th className="num">Revenue</th></tr></thead>
            <tbody>{data.map((d) => <tr key={+d.date}><td>{fmtDay(d.date)}</td><td className="num">{inr(d.value)}</td></tr>)}</tbody></table>
        </div>
      ) : (
        <div className="chart__plot">
          <svg ref={svg} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Daily revenue for the last 30 days, ending at ${inr(last.value)}`} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="chart__grid" />
                <text x={P.l - 10} y={y(t) + 4} textAnchor="end" className="chart__tick">{t === 0 ? '0' : `${t / 1000}K`}</text>
              </g>
            ))}
            {data.map((d, i) => i % 7 === 0 && <text key={i} x={x(i)} y={H - 8} textAnchor="middle" className="chart__tick">{fmtDay(d.date)}</text>)}
            <line x1={P.l} x2={W - P.r} y1={y(avg)} y2={y(avg)} className="chart__ref" />
            <text x={W - P.r + 6} y={y(avg) + 4} className="chart__tick">Avg {Math.round(avg / 1000)}K</text>
            <path d={area} className="chart__area" />
            <path d={line} className="chart__line" />
            <circle cx={x(data.length - 1)} cy={y(last.value)} r={5} className="chart__dot" />
            <text x={x(data.length - 1) + 10} y={y(last.value) - 8} className="chart__end">{inr(last.value)}</text>
            {hover !== null && (
              <g>
                <line x1={x(hover)} x2={x(hover)} y1={P.t} y2={H - P.b} className="chart__cross" />
                <circle cx={x(hover)} cy={y(data[hover].value)} r={5} className="chart__dot" />
              </g>
            )}
          </svg>
          {hover !== null && (
            <div className="chart__tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(data[hover].value) / H) * 100}%` }}>
              <span>{fmtDay(data[hover].date)}</span>
              <strong>{inr(data[hover].value)}</strong>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Horizontal single-hue bar chart: ≤24px bars, 4px rounded data-end, value at the tip. */
export function BarList({ data, unit = '' }: { data: { label: string; value: number }[]; unit?: string }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <ul className="bars" role="list">
      {data.map((d) => (
        <li key={d.label} title={`${d.label}: ${d.value}${unit}`}>
          <span className="bars__label">{d.label}</span>
          <span className="bars__track"><span className="bars__fill" style={{ width: `${(d.value / max) * 100}%` }} /></span>
          <span className="bars__val">{d.value}{unit}</span>
        </li>
      ))}
    </ul>
  );
}
