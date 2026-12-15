import { useRef, useState } from 'react';
import { editable, key, parse, type Cells, type GridSpec } from './geo';

// Kaestchenpapier zum Ausmalen. Antippen malt in der gewaehlten Farbe, nochmal
// antippen radiert. Mit dem Finger ueber mehrere Kaestchen ziehen malt alle.
// Ohne onChange nur zum Anschauen (Aufgabenbild, Auswahlbilder).
interface Props {
  spec: GridSpec;
  cells?: Cells;
  onChange?: (f: (c: Cells) => Cells) => void;
  small?: boolean;
}

const S = 30;
const PAD = 4;

export const GridField = ({ spec, cells = {}, onChange, small }: Props) => {
  const [color, setColor] = useState(0);
  const [erase, setErase] = useState(false);
  const paint = useRef<number | null>(null);   // -1 = radieren
  const svg = useRef<SVGSVGElement>(null);
  const W = spec.w * S, H = spec.h * S;

  const cellAt = (e: React.PointerEvent) => {
    const r = svg.current!.getBoundingClientRect();
    // Die Zeichnung hat ringsum PAD Rand (fuer die Achsen) — der zaehlt nicht mit.
    const px = ((e.clientX - r.left) / r.width) * (W + 2 * PAD) - PAD;
    const py = ((e.clientY - r.top) / r.height) * (H + 2 * PAD) - PAD;
    return [Math.floor(px / S), Math.floor(py / S)] as [number, number];
  };
  const apply = (x: number, y: number) => {
    if (!onChange || paint.current === null || !editable(spec, x, y)) return;
    const v = paint.current;
    onChange(c => {
      const k = key(x, y);
      if (v < 0) { if (!(k in c)) return c; const n = { ...c }; delete n[k]; return n; }
      return c[k] === v ? c : { ...c, [k]: v };
    });
  };
  const down = (e: React.PointerEvent) => {
    if (!onChange) return;
    const [x, y] = cellAt(e);
    if (!editable(spec, x, y)) return;
    e.preventDefault();
    try { svg.current!.setPointerCapture(e.pointerId); } catch { /* Stift/Maus ohne Capture: dann eben nur Tippen */ }
    paint.current = erase || cells[key(x, y)] === color ? -1 : color;
    apply(x, y);
  };
  const move = (e: React.PointerEvent) => { if (paint.current !== null) apply(...cellAt(e)); };
  const up = () => { paint.current = null; };

  const a = spec.area;
  const all = { ...spec.given, ...cells };
  return (
    <div className={`grid-field ${small ? 'small' : ''}`}>
      <svg ref={svg} viewBox={`${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`} className={onChange ? 'paintable' : ''}
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        <rect x={0} y={0} width={W} height={H} fill="#fff" />
        {onChange && a && <rect x={a.x0 * S} y={a.y0 * S} width={(a.x1 - a.x0 + 1) * S} height={(a.y1 - a.y0 + 1) * S} fill="#fffde7" />}
        {Object.entries(all).map(([k, v]) => {
          const [x, y] = parse(k);
          return <rect key={k} x={x * S} y={y * S} width={S} height={S} fill={spec.colors[v] ?? '#999'} opacity={k in spec.given ? 1 : 0.92} />;
        })}
        {Array.from({ length: spec.w + 1 }, (_, i) => <line key={`v${i}`} x1={i * S} y1={0} x2={i * S} y2={H} stroke="#b0bec5" strokeWidth={1} />)}
        {Array.from({ length: spec.h + 1 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * S} x2={W} y2={i * S} stroke="#b0bec5" strokeWidth={1} />)}
        {spec.divider !== undefined && <line x1={spec.divider * S} y1={0} x2={spec.divider * S} y2={H} stroke="#37474f" strokeWidth={4} />}
        {spec.axes?.v?.map(x => <line key={`av${x}`} x1={x * S} y1={-4} x2={x * S} y2={H + 4} stroke="#d32f2f" strokeWidth={6} />)}
        {spec.axes?.h?.map(y => <line key={`ah${y}`} x1={-4} y1={y * S} x2={W + 4} y2={y * S} stroke="#d32f2f" strokeWidth={6} />)}
        <rect x={0} y={0} width={W} height={H} fill="none" stroke="#78909c" strokeWidth={2} />
      </svg>
      {onChange && (
        <div className="grid-tools">
          {spec.colors.map((c, i) => (
            <button key={c} className={`grid-color ${!erase && color === i ? 'active' : ''}`} style={{ background: c }}
              aria-label={`Farbe ${i + 1}`} onClick={() => { setColor(i); setErase(false); }} />
          ))}
          <button className={`grid-eraser ${erase ? 'active' : ''}`} onClick={() => setErase(e => !e)}>🧽 Radieren</button>
          <button className="grid-clear" onClick={() => onChange(() => ({}))}>Alles weg</button>
        </div>
      )}
    </div>
  );
};
