export default function Logo({ className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="510"
      height="80"
      viewBox="-6 0 510 80"
      role="img"
      aria-label="WEWAVY"
      className={className}
    >
      <g fill="none" stroke="currentColor" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M0 10 L21 70 L42 10 L63 70 L84 10" />
        <path d="M106 10 H146 M106 40 H132 M106 70 H146" />
        <path d="M168 10 L189 70 L210 10 L231 70 L252 10" />
        <path d="M274 70 L304 10 L334 70" />
        <path d="M356 10 L386 70 L416 10" />
        <path d="M438 10 L468 42 L498 10 M468 42 V70" />
      </g>
    </svg>
  );
}