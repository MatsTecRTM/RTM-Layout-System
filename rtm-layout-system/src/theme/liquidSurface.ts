/**
 * Subtle "liquid" glass for persistent chrome (header, sidebar): a slightly translucent tint with
 * blur and a soft top highlight. Browsers without backdrop-filter and users who prefer reduced
 * transparency keep the solid background colour.
 */
export function liquidSurface(backgroundColor: string) {
  return {
    backgroundColor,
    backgroundImage: "none",
    "@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))": {
      backgroundColor: `color-mix(in srgb, ${backgroundColor} 84%, transparent)`,
      backgroundImage: "linear-gradient(180deg, color-mix(in srgb, #ffffff 7%, transparent), transparent 70%)",
      backdropFilter: "saturate(160%) blur(16px)",
      WebkitBackdropFilter: "saturate(160%) blur(16px)",
    },
    "@media (prefers-reduced-transparency: reduce)": {
      backgroundColor,
      backgroundImage: "none",
      backdropFilter: "none",
      WebkitBackdropFilter: "none",
    },
  } as const
}
