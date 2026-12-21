// Official "Ascent" mark. Geometry comes from the TLB logo file (120-unit
// grid, 16-unit round strokes); do not redraw it. It takes the text colour.
export function Logo() {
  return (
    <>
      <svg
        viewBox="24 24 72 70"
        fill="none"
        stroke="currentColor"
        strokeWidth="16"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M34 84 60 58 86 84" />
        <path d="M34 60 60 34 86 60" />
      </svg>
      TLB Studios
    </>
  );
}
