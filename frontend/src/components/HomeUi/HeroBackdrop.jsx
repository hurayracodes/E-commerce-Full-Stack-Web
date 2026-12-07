// components/HomeUi/HeroBackdrop.jsx — sirf rang ka background (koi photo nahi):
// upar-right halka sky blue, neeche-left gehra kala/navy (taake safed text saaf parhe), behte badal.
import { motion, useReducedMotion } from "motion/react";

function Blob({ className, background, animate, duration, delay = 0, reduce }) {
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none absolute rounded-full blur-3xl ${className}`}
      style={{ background }}
      animate={reduce ? undefined : animate}
      transition={{ duration, delay, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

export default function HeroBackdrop({ image }) {
  const reduce = useReducedMotion();

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* base: gehra kala-neela */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(160deg,#142a4a 0%,#0e1c33 55%,#080f1c 100%)" }} />

      {/* apni photo lagayi ho to (HERO_IMAGE) */}
      {image && (
        <>
          <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/10" />
        </>
      )}

      {/* halka sky blue — upar aur right se */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(85% 95% at 85% -5%, rgba(125,190,255,.85) 0%, rgba(96,165,250,.40) 40%, transparent 74%), radial-gradient(70% 70% at 15% -10%, rgba(147,205,255,.50) 0%, transparent 70%)",
        }}
      />

      {/* behte badal */}
      <Blob reduce={reduce} className="-right-20 top-6 h-[300px] w-[520px]" background="radial-gradient(ellipse, rgba(255,255,255,.20), transparent 70%)" duration={20}
        animate={{ x: [0, -70, 30, 0], y: [0, 18, -10, 0] }} />
      <Blob reduce={reduce} className="left-[28%] top-[6%] h-[220px] w-[420px]" background="radial-gradient(ellipse, rgba(255,255,255,.12), transparent 70%)" duration={26} delay={3}
        animate={{ x: [0, 90, -30, 0], y: [0, -12, 14, 0] }} />
      <Blob reduce={reduce} className="-bottom-32 right-[18%] h-[340px] w-[460px]" background="radial-gradient(ellipse, rgba(59,130,246,.22), transparent 70%)" duration={24} delay={1}
        animate={{ x: [0, -50, 40, 0], y: [0, -20, 10, 0] }} />

      {/* neeche-left andhera: yahan headline hai, text hamesha saaf parhe */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(to top right, rgba(4,8,15,.88) 0%, rgba(4,8,15,.50) 36%, rgba(4,8,15,0) 68%), linear-gradient(to top, rgba(4,8,15,.45), transparent 40%)",
        }}
      />
    </div>
  );
}