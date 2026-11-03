/** Schematic visual: an isometric lattice with measurement annotations. Decorative only. */
export function LatticeVisual() {
  const nodes: [number, number][] = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) nodes.push([200 + (i - j) * 46, 90 + (i + j) * 27]);
  const edges: [number, number, number, number][] = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++) {
      const [x, y] = nodes[i * 4 + j];
      if (i < 3) edges.push([x, y, ...nodes[(i + 1) * 4 + j]]);
      if (j < 3) edges.push([x, y, ...nodes[i * 4 + j + 1]]);
      edges.push([x, y, x, y + 70]);
    }
  return (
    <svg viewBox="0 0 400 340" className="h-full w-full" role="img" aria-label="Schematic crystal lattice">
      <g className="text-border-strong" stroke="currentColor" strokeWidth="1">
        {edges.map(([a, b, c, d], k) => (
          <line key={k} x1={a} y1={b} x2={c} y2={d} strokeOpacity={d - b === 70 ? 0.35 : 0.9} />
        ))}
      </g>
      <g className="text-data" fill="currentColor">
        {nodes.map(([x, y], k) => (
          <circle key={k} cx={x} cy={y} r={k === 5 ? 4.5 : 2.5} opacity={k === 5 ? 1 : 0.8} />
        ))}
      </g>
      <g className="text-signal" stroke="currentColor" fill="none">
        <circle cx={nodes[5][0]} cy={nodes[5][1]} r="14" strokeDasharray="2 3" />
        <line x1={nodes[5][0] + 14} y1={nodes[5][1]} x2="330" y2={nodes[5][1] - 40} />
      </g>
      <g className="text-muted-foreground font-mono" fill="currentColor" fontSize="9">
        <text x="334" y={nodes[5][1] - 44} className="text-signal" fill="currentColor">NODE 05</text>
        <text x="334" y={nodes[5][1] - 32}>a = 0.287 nm</text>
        <line x1="60" y1="300" x2="340" y2="300" stroke="currentColor" strokeOpacity="0.5" />
        <line x1="60" y1="296" x2="60" y2="304" stroke="currentColor" />
        <line x1="340" y1="296" x2="340" y2="304" stroke="currentColor" />
        <text x="200" y="318" textAnchor="middle">SCHEMATIC · NOT TO SCALE</text>
        <text x="12" y="20">X 000.000</text>
        <text x="12" y="32">Y 000.000</text>
        <text x="12" y="44">Z 000.000</text>
      </g>
    </svg>
  );
}
