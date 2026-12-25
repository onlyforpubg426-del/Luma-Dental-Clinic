import { clinics } from "./Clinics";

const palettes = [
  ["#80caff", "#eafaff", "#12669d", "#70cbce", "#ffedbc"],
  ["#8fdecf", "#fff9df", "#156b69", "#96d6a3", "#fff4be"],
  ["#a3b9f7", "#ffebde", "#3c4b8b", "#97bce9", "#ffdbb6"],
];

function Tree({ x, height, leaf, shadow }) {
  return (
    <g transform={`translate(${x},237) scale(${height})`}>
      <ellipse rx="31" ry="4" fill={shadow} opacity=".16" />
      <path
        d="M0-115C-26-113-39-30-19-24Q0-14 19-24C39-30 26-113 0-115"
        fill={leaf}
      />
      <path
        d="M0-115C13-80 9-41-19-24Q0-14 19-24C39-30 26-113 0-115"
        fill={shadow}
        opacity=".28"
      />
      <path
        d="M0 0v-88m0 49-13-18m13-2 10-12"
        stroke={shadow}
        strokeWidth="2.6"
      />
    </g>
  );
}

export default function ClinicIllustration({ index }) {
  const [sky, light, shadow, leaf, sun] = palettes[index];
  const scene = "branch" + index;
  const paint = (part) => "url(#" + scene + part + ")";
  const garden = index === 1;
  return (
    <div
      className="tourImage"
      role="img"
      aria-label={"Illustration of Luma " + clinics[index].name}
    >
      <svg
        className="facade"
        viewBox="0 0 480 320"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={scene + "Sky"} x2="0" y2="1">
            <stop stopColor={sky} />
            <stop offset=".64" stopColor={light} />
          </linearGradient>
          <linearGradient id={scene + "Glass"} x2=".2" y2="1">
            <stop stopColor={shadow} />
            <stop offset="1" stopColor={sky} />
          </linearGradient>
          <linearGradient id={scene + "Wall"} x2=".7" y2="1">
            <stop stopColor="#fff" />
            <stop offset="1" stopColor={light} />
          </linearGradient>
        </defs>
        <path fill={paint("Sky")} d="M0 0h480v320H0z" />
        <circle cx={index === 1 ? 105 : 369} cy="86" r="55" fill={sun} />
        <g fill="#fff" opacity=".78" className="clouds">
          <path d="M26 67q2-15 22-14 12-29 45-12 9 4 10 13 22-4 28 13Z" />
          <path d="M317 91q13-23 32-14 23-37 54-10 25-6 34 24Z" />
        </g>
        <path
          d="M151 42q8-3 13 4 3-9 13-10m4 23q6-1 9 4 4-7 10-7"
          fill="none"
          stroke={shadow}
          opacity=".8"
          strokeWidth="2"
        />
        <path
          fill={leaf}
          d="M0 178Q64 97 169 164T488 139V255H0Z"
          opacity=".48"
        />
        <path
          fill={shadow}
          d="M0 170Q138 235 283 163T488 174V255H0Z"
          opacity=".25"
        />
        <path fill={light} d="M0 226H480V320H0z" />
        <path fill={shadow} opacity=".11" d="M0 257H480V320H0z" />
        <path fill="#fff" opacity=".85" d="M204 237H272L326 320H149Z" />
        <path fill={shadow} opacity=".22" d="M113 236H359L421 250H160Z" />
        <Tree x={399} height={1.3} leaf={leaf} shadow={shadow} />
        <Tree x={68} height={0.92} leaf={leaf} shadow={shadow} />
        <path fill={shadow} opacity=".72" d="M313 107l60 24v104h-60Z" />
        <path
          fill={paint("Wall")}
          d={
            [
              "M103 237V116Q103 99 122 99H346V237Z",
              "M103 237V158C103 49 346 49 346 158V237Z",
              "M103 237V123H153V81H346V237Z",
            ][index]
          }
        />
        {index === 2 && <path d="M157 86H342V114H157Z" fill={paint("Glass")} />}
        <g transform={index === 2 ? "translate(0,10)" : undefined}>
          <image
            href="/assets/luma.svg"
            x="160"
            y="112"
            width="22"
            height="22"
          />
          <text x="188" y="129" fontWeight="700" fontSize="16" fill="#09325b">
            Luma Dental
          </text>
        </g>
        <path d="M94 150H356V160H94Z" fill="currentColor" />
        <path d="M103 160H346V170H116Z" fill={shadow} opacity=".2" />
        {[117, 158, 205, 269, 306].map((x, i) => (
          <g key={x}>
            <rect
              x={x}
              y="172"
              width={i === 2 ? 54 : 32}
              height={i === 2 ? 65 : 51}
              rx={garden ? 15 : 2}
              fill={paint("Glass")}
            />
            <path
              d={`M${x + 5} 207l20-27m-17 34 16-21`}
              stroke="#fff"
              strokeWidth="3"
              opacity=".32"
            />
          </g>
        ))}
        <path d="M232 172v65m-5-32v9m10-9v9" stroke="white" strokeWidth="1.8" />
        <path
          d="M195 237h73v4h-73zm-6 5h85v4h-85z"
          fill={shadow}
          opacity=".6"
        />
        <Tree x={94} height={1.28} leaf={leaf} shadow={shadow} />
        <Tree x={364} height={0.78} leaf={leaf} shadow={shadow} />
        {[103, 290].map((x) => (
          <g key={x} transform={"translate(" + x + ",223)"}>
            <path
              fill={leaf}
              d="M0 4q2-17 14-14 8-18 23-4 12-7 20 0 14-7 16 18Z"
            />
            <rect width="75" height="14" fill={shadow} rx="2" />
          </g>
        ))}
        {index === 0 ? (
          <g stroke={sky} strokeWidth="3" opacity=".6">
            <path d="M0 281h93m66 0h118m56 0h152M45 295h121m50 0h206M0 309h57m154 0h174" />
          </g>
        ) : (
          <path
            d="M0 301Q59 281 93 308T249 320Q435 295 480 274V320H0Z"
            fill={leaf}
            opacity=".6"
          />
        )}
      </svg>
      <span>Clinic illustration</span>
    </div>
  );
}
