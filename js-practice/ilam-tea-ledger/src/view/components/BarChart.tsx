import { number } from './Primitives';

export function BarChart({ labels, values, format = 'kg' }: { labels: string[]; values: number[]; format?: 'kg' | 'rs' }) {
  let max = 1;
  for (let i = 0; i < values.length; i += 1) if (values[i] > max) max = values[i];
  return <div className="bar-chart">
    <div className="chart-bars">
      {values.map((value, index) => <div className="chart-column" key={`${labels[index]}-${index}`}>
        <div className="chart-value">{format === 'kg' ? `${number(value)} kg` : number(value / 1000, 1) + 'k'}</div>
        <div className="bar-track"><div className={`bar-fill ${format === 'rs' ? 'bar-amber' : ''}`} style={{ height: `${Math.max(value > 0 ? 5 : 0, (value / max) * 100)}%` }} /></div>
        <span className="chart-label">{labels[index]}</span>
      </div>)}
    </div>
    <div className="chart-baseline" />
  </div>;
}
