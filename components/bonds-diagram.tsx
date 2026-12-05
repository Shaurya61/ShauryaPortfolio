import React from "react";

// Hand-drawn architecture of the bonds system. Boxes use the site's colour
// tokens, so the figure follows the light and dark themes.

type BoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  accent?: boolean;
  db?: boolean;
};

function Box({ x, y, w, h, title, sub, accent, db }: BoxProps) {
  const cx = x + w / 2;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={db ? 14 : 10}
        className={accent ? "stroke-zfunds" : "fill-surface stroke-rule"}
        style={accent ? { fill: "rgb(var(--zfunds) / 0.15)" } : undefined}
        strokeWidth={accent ? 2 : 1.5}
        strokeDasharray={db ? "5 4" : undefined}
      />
      <text x={cx} y={sub ? y + h / 2 - 4 : y + h / 2 + 5} textAnchor="middle" className="fill-ink text-[15px] font-semibold">
        {title}
      </text>
      {sub && (
        <text x={cx} y={y + h / 2 + 16} textAnchor="middle" className="fill-muted text-[13px]">
          {sub}
        </text>
      )}
    </g>
  );
}

function Label({ x, y, children, anchor = "start" }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end" }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="fill-muted text-[13px]">
      {children}
    </text>
  );
}

export default function BondsDiagram() {
  return (
    <figure>
      <div className="overflow-x-auto rounded-2xl border border-rule bg-bg p-4 sm:p-6">
        <svg
          viewBox="0 0 900 470"
          role="img"
          aria-label="Clients call three services. Only the Orders service talks to Grip, by REST, and Grip calls it back with webhooks. An hourly cron copies Grip's catalogue into Postgres, so pages never call Grip."
          className="min-w-[720px] text-ink"
        >
          <defs>
            <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
            </marker>
          </defs>

          {/* Clients */}
          <Box x={20} y={20} w={640} h={52} title="Customers and advisors" sub="web + iOS + Android, one Next.js codebase (apps open it in a WebView)" />

          {/* Services */}
          <Box x={20} y={150} w={150} h={80} title="Catalogue" sub="Express" />
          <Box x={190} y={150} w={150} h={80} title="Cart" sub="FastAPI" />
          <Box x={400} y={150} w={200} h={80} title="Orders" sub="NestJS, only door to Grip" accent />
          <Box x={690} y={140} w={190} h={100} title="Grip Connect" sub="bonds, KYC, payment" />

          {/* Data */}
          <Box x={20} y={300} w={150} h={64} title="Catalogue copy" sub="Postgres" db />
          <Box x={190} y={300} w={360} h={64} title="Carts, orders, holdings" sub="Postgres, plus DynamoDB and Redis" db />
          <Box x={20} y={400} w={150} h={52} title="Sync cron" sub="every hour" />

          <g stroke="currentColor" strokeWidth={1.5} fill="none" className="text-muted">
            {/* clients down to services */}
            <line x1={60} y1={72} x2={60} y2={148} markerEnd="url(#arrow)" />
            <line x1={265} y1={72} x2={265} y2={148} markerEnd="url(#arrow)" />
            <line x1={540} y1={72} x2={540} y2={148} markerEnd="url(#arrow)" />
            {/* catalogue forwards gate and KYC to orders, routed above the cart */}
            <polyline points="125,150 125,116 440,116 440,148" markerEnd="url(#arrow)" />
            {/* services down to data */}
            <line x1={95} y1={230} x2={95} y2={298} markerEnd="url(#arrow)" />
            <line x1={265} y1={230} x2={265} y2={298} markerEnd="url(#arrow)" />
            <line x1={470} y1={230} x2={470} y2={298} markerEnd="url(#arrow)" />
            {/* sync cron */}
            <line x1={95} y1={400} x2={95} y2={366} markerEnd="url(#arrow)" />
            <polyline points="170,426 575,426 575,232" markerEnd="url(#arrow)" />
          </g>

          {/* orders and Grip */}
          <g strokeWidth={2} fill="none" className="text-zfunds">
            <line x1={600} y1={170} x2={688} y2={170} stroke="currentColor" markerEnd="url(#arrow)" />
            <line x1={690} y1={200} x2={604} y2={200} stroke="currentColor" strokeDasharray="6 4" markerEnd="url(#arrow)" />
          </g>

          <Label x={68} y={104}>browse</Label>
          <Label x={273} y={104}>cart</Label>
          <Label x={548} y={104}>checkout, sell</Label>
          <Label x={350} y={108}>gate, KYC</Label>
          <Label x={644} y={162} anchor="middle">REST</Label>
          <Label x={645} y={220} anchor="middle">webhooks</Label>
          <Label x={103} y={388}>writes</Label>
          <Label x={370} y={418} anchor="middle">pulls Grip data through Orders</Label>
        </svg>
      </div>
      <figcaption className="mt-3 text-sm text-muted">
        Solid arrows are calls we make. The dashed arrow is Grip calling us back.
        Only Orders holds Grip credentials, and no page load ever reaches Grip.
      </figcaption>
    </figure>
  );
}
