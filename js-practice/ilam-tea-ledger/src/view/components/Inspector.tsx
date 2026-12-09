import type { InspectorResult } from '../../controller/LedgerController';

export function Inspector({ result }: { result: InspectorResult | null }) {
  if (!result) return <div className="inspector-strip"><span className="inspector-dot" /> <strong>DSA Inspector</strong><span>Run a search or sort to inspect its algorithm.</span></div>;
  return <div className="inspector-strip">
    <span className="inspector-dot" /><strong>DSA Inspector</strong>
    <span className="inspector-chip">{result.algorithm}</span>
    <span>n = <b>{result.n.toLocaleString()}</b></span>
    <span>Comparisons = <b>{result.comparisons.toLocaleString()}</b></span>
    <span>Swaps / moves = <b>{result.swapsMoves.toLocaleString()}</b></span>
    <span>Time = <b>{result.timeMs.toFixed(3)} ms</b></span>
  </div>;
}
