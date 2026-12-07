// components/HomeUi/LiquidHeadline.jsx (NAYI file)
// Bara headline. Mouse ke paas ek "paani ka daira" banta hai: us ke andar text sunehri/lime ho jata hai
// aur lehron jaisa halka sa hilta hai (SVG displacement). Baqi jagah text safed rehta hai.
import { useRef } from "react";
import { motion, useMotionTemplate, useTransform } from "motion/react";
import useSpotlight from "../../hooks/useSpotlight";


export const DISPLAY_FONT = "'Bricolage Grotesque', 'Inter', system-ui, sans-serif";

const textCls =
  "m-0 text-[clamp(2.7rem,5.6vw,4.5rem)] font-extrabold leading-[0.94] tracking-[-0.045em]";

export default function LiquidHeadline({ lines, boundsRef }) {
  const ref = useRef(null);
  const { x, y, r } = useSpotlight(ref, boundsRef, 130);
  const rr = useTransform(r, (v) => Math.max(0.01, v));
  // daire ke andar: lehron wali kopi dikhti hai; asli text wahan se hat jata hai (saaf paani jaisa asar)
  const mask = useMotionTemplate`radial-gradient(circle ${rr}px at ${x}px ${y}px, #000 58%, transparent 100%)`;
  const hole = useMotionTemplate`radial-gradient(circle ${rr}px at ${x}px ${y}px, transparent 58%, #000 100%)`;

  return (
    <div ref={ref} className="relative">
      {/* paani jaisa wobble (ek hi dafa, poore page ke liye) */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="hero-water" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012 0.02" numOctaves="2" seed="4" result="n">
            <animate attributeName="baseFrequency" dur="9s" values="0.012 0.02;0.02 0.012;0.012 0.02" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      {/* asli headline */}
      <motion.h1
        className={textCls}
        style={{ fontFamily: DISPLAY_FONT, color: "#fff", WebkitMaskImage: hole, maskImage: hole }}
      >
        {lines.map((line, i) => (
          <motion.span
            key={line}
            className="block"
            initial={{ opacity: 0, y: 36, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 0.1 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            {line}
          </motion.span>
        ))}
      </motion.h1>

      {/* daire ke andar wali kopi: lime + lehron wali */}
      <motion.div
        aria-hidden
        className={`pointer-events-none absolute inset-0 select-none ${textCls}`}
        style={{
          fontFamily: DISPLAY_FONT,
          color: "#fff",
          WebkitMaskImage: mask,
          maskImage: mask,
          filter: "url(#hero-water)",
        }}
      >
        {lines.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </motion.div>
    </div>
  );
}