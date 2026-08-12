export const INK = "#0f172a";
export const ACCENT = "#4f46e5";
export const ACCENT_SOFT = "#eef2ff";
export const AMBER = "#f59e0b";
export const AMBER_SOFT = "#fef3c7";
export const SLATE_SOFT = "#f1f5f9";

export function CampusScene() {
  return (
    <svg viewBox="0 0 520 380" className="w-full h-auto" role="img" aria-label="Illustration of NIT Hamirpur campus: hostel blocks, hills, a paper plane and floating notices">
      <circle cx="452" cy="62" r="26" fill={AMBER} stroke={INK} strokeWidth="3" />
      {[22, 52, 82].map((a) => (
        <line key={a} x1={452 + 44 * Math.cos((a * Math.PI) / 180)} y1={62 + 44 * Math.sin((a * Math.PI) / 180)} x2={452 + 60 * Math.cos((a * Math.PI) / 180)} y2={62 + 60 * Math.sin((a * Math.PI) / 180)} stroke={AMBER} strokeWidth="4" strokeLinecap="round" />
      ))}
      <path d="M-10 300 Q120 220 260 292 T530 280 V390 H-10 Z" fill={SLATE_SOFT} stroke={INK} strokeWidth="3" />
      <path d="M60 320 Q180 260 300 320 T520 300" fill="none" stroke={INK} strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />

      <g>
        <rect x="46" y="118" width="150" height="188" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <rect x="46" y="118" width="150" height="34" rx="10" fill={ACCENT_SOFT} stroke={INK} strokeWidth="3" />
        <circle cx="121" cy="135" r="5" fill={ACCENT} />
        <rect x="64" y="172" width="34" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="112" y="172" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="160" y="172" width="22" height="34" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="64" y="222" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="112" y="222" width="34" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="160" y="222" width="22" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="64" y="272" width="34" height="34" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="112" y="272" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="160" y="272" width="22" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
      </g>

      <g>
        <rect x="228" y="62" width="176" height="244" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <rect x="228" y="62" width="176" height="34" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <rect x="256" y="74" width="120" height="10" rx="5" fill={INK} opacity="0.85" />
        <rect x="246" y="112" width="34" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="292" y="112" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="338" y="112" width="48" height="34" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="246" y="162" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="292" y="162" width="34" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="338" y="162" width="48" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="246" y="212" width="34" height="34" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="292" y="212" width="34" height="34" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <rect x="338" y="212" width="48" height="34" rx="6" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
        <rect x="246" y="262" width="140" height="24" rx="12" fill={SLATE_SOFT} stroke={INK} strokeWidth="2.5" />
      </g>

      <g>
        <circle cx="416" cy="314" r="44" fill="#ffffff" stroke={INK} strokeWidth="3" />
        <circle cx="416" cy="314" r="30" fill="none" stroke={INK} strokeWidth="3" />
        <path d="M436 334 L448 346" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <rect x="468" y="280" width="46" height="56" rx="4" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
        <path d="M474 290 h34 M474 300 h34 M474 310 h22" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>

      <g>
        <path d="M112 300 L176 300 M104 306 L184 306" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <rect x="128" y="318" width="46" height="34" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="3" />
        <path d="M140 318 v34 M162 318 v34" stroke={INK} strokeWidth="2.5" opacity="0.6" />
      </g>

      <path d="M356 330 q40 -46 118 -54 M356 330 l26 2 24 -18 -20 -2 2 10" fill={ACCENT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />

      <path d="M292 40 a30 30 0 0 1 30 30 q8 -18 30 -18 -14 14 0 28 -20 -6 -30 8 -2 -20 -30 -16 0 -18 -30 -22 18 -6 30 -10 z" fill={SLATE_SOFT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />

      <rect x="72" y="66" width="96" height="38" rx="19" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2.5" />
      <circle cx="96" cy="85" r="7" fill="#ffffff" stroke={INK} strokeWidth="2" />
      <circle cx="120" cy="85" r="7" fill="#ffffff" stroke={INK} strokeWidth="2" />
      <circle cx="144" cy="85" r="7" fill="#ffffff" stroke={INK} strokeWidth="2" />

      <g>
        <path d="M400 96 l-12 26 12 26 12 -26 z" fill={INK} />
        <rect x="388" y="118" width="24" height="6" rx="3" fill={INK} />
      </g>
    </svg>
  );
}

export function TechCornerIllo() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="A terminal window with code lines, a tag pill and a username chip">
      <rect x="18" y="30" width="204" height="118" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <rect x="18" y="30" width="204" height="26" rx="10" fill={ACCENT_SOFT} stroke={INK} strokeWidth="3" />
      <circle cx="36" cy="43" r="3.5" fill={INK} opacity="0.75" />
      <circle cx="50" cy="43" r="3.5" fill={INK} opacity="0.75" />
      <circle cx="64" cy="43" r="3.5" fill={INK} opacity="0.75" />
      <rect x="86" y="37" width="74" height="12" rx="6" fill="#ffffff" stroke={INK} strokeWidth="2" />
      <text x="123" y="46" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" fill={INK}>campus-connect</text>

      <path d="M36 74 l8 8 -8 8" fill="none" stroke={ACCENT} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="50" y="72" width="120" height="8" rx="4" fill={SLATE_SOFT} stroke={INK} strokeWidth="2" />
      <rect x="50" y="86" width="92" height="8" rx="4" fill={SLATE_SOFT} stroke={INK} strokeWidth="2" />
      <rect x="36" y="102" width="18" height="18" rx="5" fill="#d1fae5" stroke={INK} strokeWidth="2" />
      <path d="M42 111 h6" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <rect x="60" y="102" width="94" height="18" rx="9" fill={AMBER_SOFT} stroke={INK} strokeWidth="2" />
      <text x="107" y="114" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" fill={INK}>#GSoC</text>
      <rect x="162" y="102" width="46" height="18" rx="9" fill={ACCENT_SOFT} stroke={INK} strokeWidth="2" />
      <text x="185" y="114" textAnchor="middle" fontSize="8" fontWeight="700" fontFamily="Space Grotesk, sans-serif" fill={INK}>@you</text>

      <path d="M196 132 a14 14 0 1 1 0 28 a14 14 0 1 1 0 -28 z" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <path d="M196 141 v8 M192.5 145 l3.5 3.5 3.5 -3.5" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MarketIllo() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="A box with a price tag">
      <g>
        <rect x="48" y="86" width="124" height="78" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3.5" />
        <rect x="48" y="86" width="124" height="22" rx="10" fill={AMBER_SOFT} stroke={INK} strokeWidth="3.5" />
        <path d="M110 66 v20" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M110 66 q-26 -10 -30 -4 q-3 6 8 14 M110 66 q26 -10 30 -4 q3 6 -8 14" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <path d="M68 132 h56 M68 146 h36" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.4" />
      </g>
      <g>
        <path d="M158 44 L204 66 q8 3 5 11 l-20 34 q-3 8 -11 5 l-46 -22 q-8 -3 -5 -11 l20 -34 q3 -8 11 -5 z" fill="#ffffff" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <circle cx="184" cy="76" r="14" fill={ACCENT_SOFT} stroke={INK} strokeWidth="3" />
        <path d="M178 70 h12" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function LostFoundIllo() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="A key being found with a magnifying glass">
      <circle cx="168" cy="58" r="32" fill="none" stroke={INK} strokeWidth="4" />
      <path d="M192 82 L212 102" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="168" cy="58" r="13" fill={AMBER_SOFT} stroke={INK} strokeWidth="3" />
      <path d="M60 70 L60 150 M60 150 q-14 0 -14 -12 v-8 q0 -12 14 -12 M60 150 q14 0 14 -12" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="86" cy="106" r="6" fill={ACCENT} stroke={INK} strokeWidth="2.5" />
      <circle cx="96" cy="126" r="6" fill={ACCENT} stroke={INK} strokeWidth="2.5" />
      <path d="M204 30 l10 12 -10 12 -10 -12 z" fill={ACCENT} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function CornerIllo() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="A laptop showing mirrored college notices, a calendar and a pinned paper">
      <rect x="16" y="28" width="54" height="58" rx="8" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <rect x="16" y="28" width="54" height="15" rx="8" fill={ACCENT_SOFT} stroke={INK} strokeWidth="3" />
      <circle cx="32" cy="35.5" r="2.5" fill={INK} />
      <circle cx="54" cy="35.5" r="2.5" fill={INK} />
      <path d="M26 54 h34 M26 65 h34 M26 76 h22" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.4" />
      <rect x="46" y="68" width="14" height="10" rx="3" fill={AMBER_SOFT} stroke={INK} strokeWidth="2" />

      <rect x="92" y="34" width="112" height="70" rx="8" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <rect x="100" y="43" width="58" height="7" rx="3.5" fill={INK} opacity="0.75" />
      <rect x="100" y="57" width="96" height="9" rx="4.5" fill={SLATE_SOFT} stroke={INK} strokeWidth="2" />
      <rect x="100" y="72" width="78" height="9" rx="4.5" fill={SLATE_SOFT} stroke={INK} strokeWidth="2" />
      <rect x="100" y="87" width="52" height="9" rx="4.5" fill={AMBER_SOFT} stroke={INK} strokeWidth="2" />
      <path d="M78 104 h118 l12 16 a5 5 0 0 1 -4.4 7.4 H70.4 A5 5 0 0 1 66 120 z" fill={ACCENT_SOFT} stroke={INK} strokeWidth="3" strokeLinejoin="round" />

      <circle cx="192" cy="72" r="14" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <path d="M192 65 v11 M187.5 70.5 l4.5 4.5 4.5 -4.5" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      <g transform="rotate(-6 200 32)">
        <rect x="170" y="12" width="60" height="48" rx="6" fill={AMBER_SOFT} stroke={INK} strokeWidth="3" />
        <path d="M180 24 h40 M180 34 h40 M180 44 h26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      </g>
      <circle cx="200" cy="30" r="7" fill={INK} />
      <circle cx="200" cy="30" r="2.5" fill="#ffffff" />
    </svg>
  );
}

export function ResultsIllo() {
  return (
    <svg viewBox="0 0 240 180" className="w-full h-auto" role="img" aria-label="A result sheet with grade pills and a magnifying glass">
      <rect x="52" y="26" width="136" height="128" rx="10" fill="#ffffff" stroke={INK} strokeWidth="3" />
      <path d="M52 56 h136" stroke={INK} strokeWidth="3" opacity="0.15" />
      <rect x="70" y="72" width="34" height="16" rx="8" fill="#d1fae5" stroke={INK} strokeWidth="2" />
      <text x="87" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK}>A+</text>
      <rect x="112" y="72" width="34" height="16" rx="8" fill="#dbeafe" stroke={INK} strokeWidth="2" />
      <text x="129" y="84" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK}>B</text>
      <rect x="70" y="100" width="34" height="16" rx="8" fill="#d1fae5" stroke={INK} strokeWidth="2" />
      <text x="87" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK}>A</text>
      <rect x="112" y="100" width="34" height="16" rx="8" fill="#fee2e2" stroke={INK} strokeWidth="2" />
      <text x="129" y="112" textAnchor="middle" fontSize="10" fontWeight="800" fill={INK}>D</text>
      <path d="M68 132 h86" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
      <circle cx="180" cy="44" r="24" fill="none" stroke={INK} strokeWidth="4" />
      <circle cx="180" cy="44" r="10" fill={AMBER_SOFT} stroke={INK} strokeWidth="2.5" />
      <path d="M198 62 L212 76" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    </svg>
  );
}
