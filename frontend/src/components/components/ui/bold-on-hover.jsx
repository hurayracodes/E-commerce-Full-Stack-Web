import { useRef } from "react";
import { stagger, useAnimate } from "motion/react";

const BoldOnHover = ({
  text,
  initialStyle = "'wght' 400, 'slnt' 0",
  hoverStyle = "'wght' 900, 'slnt' -10",
  staggerTiming = 0.03,
  staggerOrigin = "first",
  className = "",
  onClick,
}) => {
  const [scope, animate] = useAnimate();
  const timeoutRef = useRef(null);

  const run = (style) => {
    animate(
      ".char",
      { fontVariationSettings: style },
      {
        type: "spring",
        duration: 0.7,
        delay: stagger(staggerTiming, { from: staggerOrigin }),
      }
    );
  };

  const handleEnter = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => run(hoverStyle), 50);
  };

  const handleLeave = () => {
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => run(initialStyle), 50);
  };

  return (
    <span
      ref={scope}
      className={className}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      onClick={onClick}
    >
      <span className="sr-only">{text}</span>
      {text.split("").map((char, index) => (
        <span
          key={index}
          className="char inline-block whitespace-pre"
          aria-hidden="true"
          style={{ fontVariationSettings: initialStyle }}
        >
          {char}
        </span>
      ))}
    </span>
  );
};

export default BoldOnHover;