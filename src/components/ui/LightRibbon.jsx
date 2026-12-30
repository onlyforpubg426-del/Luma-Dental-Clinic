import { useId } from "react";

// Project one continuous circle onto two planes, on either side of the molar.
export function LightRibbon({ front = false }) {
  const id = useId();
  return (
    <svg className="lightRibbon" aria-hidden="true" viewBox="0 0 600 600">
      <defs>
        <clipPath id={id}>
          <rect x="-320" y={front ? 0 : -320} width="640" height="320" />
        </clipPath>
        <linearGradient
          id={id + "-tail"}
          gradientUnits="userSpaceOnUse"
          x1="0"
          x2="0"
          y1="-205"
          y2="0"
        >
          <stop stopColor="#249fff" stopOpacity="0" />
          <stop offset=".55" stopColor="#5acfff" stopOpacity=".85" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <radialGradient id={id + "-glow"}>
          <stop stopColor="white" />
          <stop offset=".23" stopColor="#9deaff" stopOpacity=".9" />
          <stop offset="1" stopColor="#159aff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(300 295) rotate(-24) scale(1 .56)">
        <g clipPath={"url(#" + id + ")"}>
          <circle
            r="283"
            stroke="#66bbfb"
            strokeOpacity=".5"
            strokeWidth="5"
          />
          <circle r="283" stroke="white" strokeOpacity=".92" strokeWidth="2" />
          <circle
            r="294"
            stroke="white"
            strokeOpacity=".55"
            strokeWidth="1.4"
          />
          <g className="ribbonLights">
            {[0, 180].map((angle) => (
              <g key={angle} transform={"rotate(" + angle + ")"}>
                <path
                  d="M200 -200 A283 283 0 0 1 283 0"
                  stroke={"url(#" + id + "-tail)"}
                  strokeWidth="6"
                />
                <g transform="translate(283 0) scale(1 1.7)">
                  <circle r="32" fill={"url(#" + id + "-glow)"} />
                  <path
                    fill="white"
                    d="M0-18Q1-1 15 0Q1 1 0 18Q-1 1-15 0Q-1-1 0-18"
                  />
                  <circle r="3.5" fill="white" />
                </g>
              </g>
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
}

// Jitter a fixed grid to cover the full hero without hydration-time randomness.
const flecks = Array.from({ length: 108 }, (_, i) => {
  const x = ((i % 12) + 0.12 + ((i * 37) % 79) / 100) / 12;
  const y = (Math.floor(i / 12) + 0.14 + ((i * 53) % 73) / 100) / 9;
  const quiet = y > 0.15 && y < 0.8 && Math.abs(x - 0.5) > 0.2;
  return {
    left: x * 100 + "%",
    top: y * 100 + "%",
    width: (i % 7 === 0 ? 16 : 3 + (i % 5)) * (quiet ? 0.72 : 1) + "px",
    "--intensity": quiet ? 0.38 : 0.93,
    animationDelay: -(i * 1.31) + "s",
    animationDuration: 3.6 + (i % 5) * 0.72 + "s",
  };
});

export function PearlField() {
  return (
    <div className="pearlBounds" aria-hidden="true">
      <div className="pearlField">
        {flecks.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
    </div>
  );
}
