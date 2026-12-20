// Official "Ascent" mark, reverse version. Geometry comes from the TLB logo
// file (120-unit grid, 16-unit round strokes); do not redraw it.
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="24 24 72 70" fill="none" aria-hidden="true" className="h-8 w-8">
        <g strokeWidth="16" strokeLinecap="round" strokeLinejoin="round">
          <path d="M34 84 60 58 86 84" stroke="#fff" />
          <path d="M34 60 60 34 86 60" stroke="var(--accent)" />
        </g>
      </svg>
      <span className="font-logo whitespace-nowrap text-base font-medium text-white sm:text-lg">
        <b className="font-bold">TLB</b> Studios
      </span>
    </span>
  );
}
