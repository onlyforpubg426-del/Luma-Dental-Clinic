import { useRef } from "react";
import { useInView } from "framer-motion";
import { GradientDots } from "./gradient-dots";

const LUMA_DOTS: [string, string, string, string] = [
  "#0a5fe0",
  "#13a4ff",
  "#5fd8ff",
  "#6f7dff",
];

export function HeroDots({
  className = "",
  paused = false,
}: {
  className?: string;
  paused?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "160px 0px" });
  return (
    <div
      ref={ref}
      className={`heroDots${className ? ` ${className}` : ""}`}
      aria-hidden="true"
    >
      <GradientDots
        className="heroDotsField"
        dotSize={15}
        spacing={18}
        duration={40}
        backgroundColor="#ffffff"
        colors={LUMA_DOTS}
        hueCycle={false}
        paused={paused || !inView}
      />
    </div>
  );
}
