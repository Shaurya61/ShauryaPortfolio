import React from "react";

// The Ask AI pipeline: exact numbers from SQL and relevant responses from
// hybrid search go into one prompt, and every quote is checked before display.

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines?: string[];
  accent?: boolean;
};

function Box({ x, y, w, h, title, lines = [], accent }: BoxProps) {
  const cx = x + w / 2;
  const top = y + h / 2 - (lines.length * 20) / 2 + 4;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={10}
        className={accent ? "stroke-sayso" : "fill-surface stroke-rule"}
        style={accent ? { fill: "rgb(var(--sayso) / 0.15)" } : undefined}
        strokeWidth={accent ? 2 : 1.5}
      />
      <text x={cx} y={top} textAnchor="middle" className="fill-ink text-[15px] font-semibold">
        {title}
      </text>
      {lines.map((line, i) => (
        <text key={line} x={cx} y={top + 21 + i * 20} textAnchor="middle" className="fill-muted text-[13px]">
          {line}
        </text>
      ))}
    </g>
  );
}

export default function SaysoDiagram() {
  return (
    <figure>
      <div className="overflow-x-auto rounded-2xl border border-rule bg-bg p-4 sm:p-6">
        <svg
          viewBox="0 0 940 310"
          role="img"
          aria-label="A question goes to SQL for exact statistics and to hybrid search for relevant responses. Both feed one Gemini prompt. Every quote in the answer is checked against the real response before it is shown."
          className="min-w-[760px] text-ink"
        >
          <defs>
            <marker id="sayso-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>

          <Box x={20} y={125} w={120} h={60} title="Question" />
          <Box x={190} y={30} w={210} h={80} title="SQL aggregates" lines={["exact counts, averages, NPS"]} />
          <Box x={190} y={160} w={210} h={120} title="Hybrid search" lines={["pgvector, top 30", "full-text, top 30", "merged by rank fusion → 15"]} />
          <Box x={450} y={110} w={150} h={90} title="Gemini" lines={["answer + citations", "as JSON"]} accent />
          <Box x={640} y={110} w={140} h={90} title="Check quotes" lines={["verbatim match", "or dropped"]} />
          <Box x={820} y={110} w={100} h={90} title="Answer" lines={["quotes", "highlighted"]} />

          <g stroke="currentColor" strokeWidth={1.5} fill="none" className="text-muted">
            <polyline points="140,155 165,155 165,70 188,70" markerEnd="url(#sayso-arrow)" />
            <polyline points="140,155 165,155 165,220 188,220" markerEnd="url(#sayso-arrow)" />
            <polyline points="400,70 425,70 425,140 448,140" markerEnd="url(#sayso-arrow)" />
            <polyline points="400,220 425,220 425,170 448,170" markerEnd="url(#sayso-arrow)" />
            <line x1={600} y1={155} x2={638} y2={155} markerEnd="url(#sayso-arrow)" />
            <line x1={780} y1={155} x2={818} y2={155} markerEnd="url(#sayso-arrow)" />
          </g>
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        Numbers come from SQL, never from the model. The model only reads and
        explains, and every quote it cites is checked against the real response.
      </figcaption>
    </figure>
  );
}
