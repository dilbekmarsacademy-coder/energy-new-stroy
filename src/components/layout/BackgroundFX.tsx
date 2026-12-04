/** Global fon: nozik blueprint grid (SVG pattern, ~4%) + noise grain (fixed, pointer-events none) */
export function BackgroundFX() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <svg className="absolute inset-0 h-full w-full opacity-[0.045]" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="bp-s" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="var(--c-muted)" strokeWidth="0.5" />
          </pattern>
          <pattern id="bp-l" width="96" height="96" patternUnits="userSpaceOnUse">
            <rect width="96" height="96" fill="url(#bp-s)" />
            <path d="M96 0H0V96" fill="none" stroke="var(--c-muted)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#bp-l)" />
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_70%_0%,rgba(47,140,255,0.07),transparent_60%)]" />
      <div
        className="absolute -inset-[50%] opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")",
        }}
      />
    </div>
  )
}
