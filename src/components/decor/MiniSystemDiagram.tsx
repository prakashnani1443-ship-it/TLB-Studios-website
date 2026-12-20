// Small per-service system diagram — a few nodes and connecting lines in the
// brand's cyan/violet language, standing in for a literal icon. Five preset
// layouts so the five service cards don't all repeat the same shape.
const layouts: { nodes: [number, number][]; edges: [number, number][] }[] = [
  {
    nodes: [
      [4, 20],
      [24, 6],
      [24, 34],
      [46, 20],
    ],
    edges: [
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
    ],
  },
  {
    nodes: [
      [6, 8],
      [6, 32],
      [26, 20],
      [46, 20],
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
    ],
  },
  {
    nodes: [
      [4, 20],
      [20, 6],
      [36, 20],
      [20, 34],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
    ],
  },
  {
    nodes: [
      [4, 6],
      [4, 34],
      [26, 20],
      [46, 8],
      [46, 32],
    ],
    edges: [
      [0, 2],
      [1, 2],
      [2, 3],
      [2, 4],
    ],
  },
  {
    nodes: [
      [4, 20],
      [18, 6],
      [32, 20],
      [18, 34],
      [46, 20],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 0],
      [2, 4],
    ],
  },
];

export default function MiniSystemDiagram({
  variant,
  className = "",
}: {
  variant: number;
  className?: string;
}) {
  const layout = layouts[variant % layouts.length];
  return (
    <svg
      viewBox="0 0 50 40"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      {layout.edges.map(([a, b], i) => (
        <line
          key={i}
          x1={layout.nodes[a][0]}
          y1={layout.nodes[a][1]}
          x2={layout.nodes[b][0]}
          y2={layout.nodes[b][1]}
          stroke="#22d3ee"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      ))}
      {layout.nodes.map(([x, y], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={i === 0 ? 3 : 2.2}
          fill={i === 0 ? "#22d3ee" : "#8b5cf6"}
          fillOpacity={i === 0 ? 0.9 : 0.5}
        />
      ))}
    </svg>
  );
}
