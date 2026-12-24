"use client";
import { useState } from "react";
export function Logo() {
  return (
    <a className="logo" href="/" aria-label="Chumps Motion Lab home">
      <img src="/logo.svg" alt="" />
      Chumps
    </a>
  );
}
export function Mascot() {
  const [gaze, set] = useState([-8, 5]);
  return (
    <svg
      className="mascot"
      viewBox="0 0 400 340"
      role="img"
      aria-label="Chumps mascot"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        set([
          22 * ((e.clientX - r.x) / r.width - 0.5),
          20 * ((e.clientY - r.y) / r.height - 0.35),
        ]);
      }}
      onPointerLeave={() => set([-8, 5])}
    >
      <path
        fill="#101c4a"
        d="M26 70H345V80H357V90H369V100H381V110H393V123H400V307H390V318H379V328H367V338H53V328H41V318H29V308H17V298H7V285H0V95H10V81H26Z"
      />
      <path
        fill="#2033ae"
        d="M12 270L350 90H362V104H375V116H389V302H378V315H364V326H57V316H45V306H33V296H22Z"
      />
      <path fill="#3046de" d="M343 125H389V286H345ZM110 301H307V326H110Z" />
      <path
        fill="#131e5a"
        d="M10 92H23V80H345V90H357V101H369V279H359V292H347V302H22V292H10Z"
      />
      <path
        fill="#829eff"
        d="M12 101H23V90H34V81H337V91H348V102H358V274H346V285H334V291H31V282H21V273H12Z"
      />
      <path
        fill="#4464fa"
        d="M23 113H33V100H44V93H337V102H347V113H358V265H346V279H335V290H33V280H23Z"
      />
      <path
        fill="#3450ed"
        d="M23 255H34V268H332V257H346V113H358V272H346V283H335V291H33V280H23Z"
      />
      <path
        fill="#c3d6ff"
        d="M24 101H35V90H86V101H35V112H24ZM12 119H23V147H12Z"
      />
      <g className="bars">
        {[50, 78, 63, 108, 91, 126].map((h, i) => (
          <g key={i} transform={`translate(${43 + i * 50} ${255 - h})`}>
            <path fill="#233abb" d={`M0 0H35V7H42V${h + 7}H7V${h}H0Z`} />
            <rect width="35" height={h} fill="#fbfdff" />
          </g>
        ))}
      </g>
      <g className="blink">
        {[139, 235].map((x, i) => (
          <g key={x}>
            <circle cx={x + 4} cy="81" r="60" fill="#1d319f" />
            <circle
              cx={x}
              cy="72"
              r="58"
              fill="#fff"
              stroke="#10172a"
              strokeWidth="10"
            />
            <circle
              cx={x + gaze[0] + (i ? -5 : 4)}
              cy={72 + gaze[1]}
              r="28"
              fill="#10172a"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
