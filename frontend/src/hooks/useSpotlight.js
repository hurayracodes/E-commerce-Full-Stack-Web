import { useEffect } from "react";
import { useMotionValue } from "motion/react";

export default function useSpotlight(targetRef, boundsRef, radius = 130) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const r = useMotionValue(0);

  useEffect(() => {
    const target = targetRef.current;
    const bounds = boundsRef.current;
    if (!target || !bounds) return;

    const onPointerMove = (event) => {
      const targetRect = target.getBoundingClientRect();
      const boundsRect = bounds.getBoundingClientRect();
      x.set(event.clientX - targetRect.left);
      y.set(event.clientY - targetRect.top);

      const insideBounds =
        event.clientX >= boundsRect.left &&
        event.clientX <= boundsRect.right &&
        event.clientY >= boundsRect.top &&
        event.clientY <= boundsRect.bottom;
      r.set(insideBounds ? radius : 0);
    };

    const onPointerLeave = () => r.set(0);

    bounds.addEventListener("pointermove", onPointerMove, { passive: true });
    bounds.addEventListener("pointerleave", onPointerLeave);

    return () => {
      bounds.removeEventListener("pointermove", onPointerMove);
      bounds.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [targetRef, boundsRef, radius, x, y, r]);

  return { x, y, r };
}
