/** Tiny template diagrams keep private resume data out of the dashboard list. */
export function SheetIcon({ template }: { template: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 40" className="mr-3 inline-block h-10 w-8 shrink-0 align-middle">
      <rect x=".6" y=".6" width="30.8" height="38.8" rx="3" fill="white" stroke="#bcc1b6" />
      {template.includes("two-column") && <path d="M1 3Q1 1 3 1h7v38H3Q1 39 1 37Z" fill="#e0e9d3" />}
      <rect x={template === "classic" ? 9 : 4} y="5" width="14" height="2.6" fill="#20241d" />
      {[11,21,31].map(y => (
        <g key={y} transform={template.includes("two-column") ? "translate(8 0) scale(.7 1)" : undefined}>
          <path d={`M4 ${y}h23`} stroke={template === "modern" ? "#508010" : "#5f625d"} strokeWidth="1.2"/>
          <path d={`M4 ${y+3}h22m-22 2.5h15`} stroke="#c3c8c2"/>
        </g>
      ))}
    </svg>
  );
}
