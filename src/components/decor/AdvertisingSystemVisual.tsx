// Abstract campaign-system visualization for the Advertising & Growth
// spotlight — built from CSS/SVG rather than a generated poster image, so it
// reads as a product/interface rather than concept art. No real numbers.
const bars = [38, 62, 48, 80, 58, 70, 45];
const channels = ["Meta", "Google", "Retargeting"];

export default function AdvertisingSystemVisual() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-2 shadow-[0_30px_80px_-30px_rgba(34,211,238,0.3)]">
      <div className="flex items-center gap-1.5 border-b border-border bg-ink/60 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="h-2.5 w-2.5 rounded-full bg-border" />
        <span className="ml-3 text-[11px] text-muted">Campaign Overview</span>
      </div>

      <div className="space-y-6 p-6">
        <div className="flex flex-wrap gap-2">
          {channels.map((c) => (
            <span
              key={c}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-ink px-3 py-1 text-xs text-muted"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {c}
            </span>
          ))}
        </div>

        <div className="flex h-28 items-end gap-2" role="img" aria-label="Abstract campaign performance chart">
          {bars.map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-t-sm bg-gradient-to-t from-accent/20 to-accent/70"
              style={{ height: `${h}%` }}
            />
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px] uppercase tracking-wide text-muted">
          <span>Ad</span>
          <span className="h-px flex-1 bg-border mx-2" />
          <span>Lead</span>
          <span className="h-px flex-1 bg-border mx-2" />
          <span className="text-accent">Report</span>
        </div>
      </div>
    </div>
  );
}
