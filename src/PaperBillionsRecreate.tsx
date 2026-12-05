// ---------------- PAPER BILLIONS RECREATION — VISUALS ONLY ----------------
// Flat 2D paper-cartoon style (Paper Billions / Overnight method): one shot
// per narration line, 355 shots, data-driven from paperBillionsData.ts.
// NO AUDIO YET — the user records the voiceover himself. See VO_FILE below:
// drop the finished recording at public/paperbillions/vo-full.wav, set
// VO_FILE to 'paperbillions/vo-full.wav', and the full VO attaches on frame 0.
//
// TIMING: durations come from props (calculateMetadata reads
// public/paperbillions/timings.json when it exists, else estimates at
// 160 wpm). No code change needed to re-time.
import React from 'react';
import {AbsoluteFill, Audio, interpolate, Series, staticFile, useCurrentFrame} from 'remotion';
import {
  SHOTS,
  ESTIMATED_DURATIONS,
  ESTIMATED_TOTAL_FRAMES,
  FPS,
  durationsFromRealTimings,
  totalFrames,
  classifyTemplate,
  shotCharacter,
  type Shot,
  type TemplateKey,
} from './paperBillionsData';

// ============ VO ATTACH POINT — user's own recording, attached ============
// The finished full-length recording lives at
//   ~/workspace/remotion/public/paperbillions/vo-full.wav
// (user's own voiceover, 777.8s) and attaches on frame 0. Timings come from
// public/paperbillions/timings.json via paperBillionsMetadata().
const VO_FILE: string | null = 'paperbillions/vo-full.wav';
// =============================================================================

const PAPER = '#F3ECDA';
const PAPER_DARK = '#E9DFC4';
const CARD = '#FFFDF4';
const INK = '#211D16';
const RED = '#B8352A';
const RED_DARK = '#8E281F';
const MUTED = '#6B6252';
const BLUE = '#3E5C76';
const BLUE_LIGHT = '#7FA3BC';
const GREEN = '#5B7A4E';
const AMBER = '#D9A441';
const GREY = '#8A8578';
const SKIN_J = '#E9C49B';
const SKIN_A = '#EFC9A0';
const SKIN_G = '#D9B48F';

const FONT_STACK = "'Caveat', 'Segoe Print', 'Comic Sans MS', cursive, sans-serif";

/** Self-hosted handwritten font (local TTFs — render never depends on the network). */
const FontFace: React.FC = () => (
  <style>{`
    @font-face { font-family: 'Caveat'; font-style: normal; font-weight: 400;
      font-display: swap; src: url(${staticFile('fonts/caveat-regular.ttf')}) format('truetype'); }
    @font-face { font-family: 'Caveat'; font-style: normal; font-weight: 700;
      font-display: swap; src: url(${staticFile('fonts/caveat-bold.ttf')}) format('truetype'); }
  `}</style>
);

// ---------------- FLAT CARTOON FIGURES (local box 300 x 430) ----------------
// Jensen: round head, glasses, grey hair, black leather jacket.
const JensenFigure: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M70 430 L82 232 Q88 196 122 186 L178 186 Q212 196 218 232 L230 430 Z" fill="#191919" stroke={INK} strokeWidth="4" />
    <path d="M150 190 L150 430" stroke="#3A3A3A" strokeWidth="4" />
    <path d="M122 186 L150 216 L178 186" fill="none" stroke="#3A3A3A" strokeWidth="5" />
    <rect x="52" y="205" width="36" height="190" rx="17" fill="#191919" stroke={INK} strokeWidth="4" transform="rotate(6 70 210)" />
    <rect x="212" y="205" width="36" height="190" rx="17" fill="#191919" stroke={INK} strokeWidth="4" transform="rotate(-6 230 210)" />
    <circle cx="88" cy="105" r="12" fill={SKIN_J} stroke={INK} strokeWidth="3" />
    <circle cx="212" cy="105" r="12" fill={SKIN_J} stroke={INK} strokeWidth="3" />
    <circle cx="150" cy="105" r="62" fill={SKIN_J} stroke={INK} strokeWidth="4" />
    <path d="M90 100 Q88 38 150 36 Q212 38 210 100 Q198 58 150 56 Q102 58 90 100 Z" fill="#C9C4B8" stroke={INK} strokeWidth="3" />
    <circle cx="126" cy="106" r="21" fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth="5" />
    <circle cx="174" cy="106" r="21" fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth="5" />
    <path d="M147 106 L153 106 M105 102 L88 96 M195 102 L212 96" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <circle cx="126" cy="106" r="4" fill={INK} />
    <circle cx="174" cy="106" r="4" fill={INK} />
    <path d="M132 148 Q150 160 168 148" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  </g>
);

// Alice Huang: dark blazer, shoulder-length dark hair.
const AliceFigure: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M70 430 L82 232 Q88 196 122 186 L178 186 Q212 196 218 232 L230 430 Z" fill="#2F3644" stroke={INK} strokeWidth="4" />
    <path d="M150 190 L150 430" stroke="#1E2430" strokeWidth="4" />
    <path d="M122 186 L150 214 L178 186" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
    <rect x="52" y="205" width="36" height="190" rx="17" fill="#2F3644" stroke={INK} strokeWidth="4" transform="rotate(6 70 210)" />
    <rect x="212" y="205" width="36" height="190" rx="17" fill="#2F3644" stroke={INK} strokeWidth="4" transform="rotate(-6 230 210)" />
    <path d="M86 90 Q80 30 150 28 Q220 30 214 90 L214 210 Q200 236 186 210 L186 120 L114 120 L114 210 Q100 236 86 210 Z" fill="#2B2320" stroke={INK} strokeWidth="3" />
    <circle cx="150" cy="105" r="60" fill={SKIN_A} stroke={INK} strokeWidth="4" />
    <path d="M92 102 Q90 40 150 38 Q210 40 208 102 Q196 62 150 60 Q104 62 92 102 Z" fill="#2B2320" stroke={INK} strokeWidth="3" />
    <circle cx="127" cy="104" r="5" fill={INK} />
    <circle cx="173" cy="104" r="5" fill={INK} />
    <path d="M118 88 Q127 82 136 88 M164 88 Q173 82 182 88" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    <path d="M136 150 Q150 158 164 150" fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" />
    <circle cx="92" cy="132" r="5" fill={AMBER} stroke={INK} strokeWidth="2" />
    <circle cx="208" cy="132" r="5" fill={AMBER} stroke={INK} strokeWidth="2" />
  </g>
);

// Grey-suited agent, sunglasses.
const AgentFigure: React.FC<{x: number; y: number; s?: number; flip?: boolean}> = ({x, y, s = 1, flip}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M70 430 L82 232 Q88 196 122 186 L178 186 Q212 196 218 232 L230 430 Z" fill="#6E6A63" stroke={INK} strokeWidth="4" />
    <path d="M150 190 L150 430" stroke="#4A463F" strokeWidth="4" />
    <rect x="138" y="196" width="24" height="60" fill={RED} stroke={INK} strokeWidth="2" />
    <rect x="52" y="205" width="36" height="190" rx="17" fill="#6E6A63" stroke={INK} strokeWidth="4" transform="rotate(6 70 210)" />
    <rect x="212" y="205" width="36" height="190" rx="17" fill="#6E6A63" stroke={INK} strokeWidth="4" transform="rotate(-6 230 210)" />
    <circle cx="150" cy="105" r="62" fill={SKIN_G} stroke={INK} strokeWidth="4" />
    <path d="M90 100 Q88 38 150 36 Q212 38 210 100 Q196 60 150 58 Q104 60 90 100 Z" fill="#3A352E" stroke={INK} strokeWidth="3" />
    <rect x="106" y="94" width="88" height="26" rx="12" fill={INK} />
    <path d="M106 100 L92 92 M194 100 L208 92" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <path d="M138 150 L162 150" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  </g>
);

// Generic flat figure (shirt colour param).
const GenericFigure: React.FC<{x: number; y: number; s?: number; flip?: boolean; shirt?: string; hair?: string; skin?: string}> = ({x, y, s = 1, flip, shirt = BLUE, hair = '#4A3524', skin = '#E8C39A'}) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
    <path d="M70 430 L82 232 Q88 196 122 186 L178 186 Q212 196 218 232 L230 430 Z" fill={shirt} stroke={INK} strokeWidth="4" />
    <rect x="52" y="205" width="36" height="190" rx="17" fill={shirt} stroke={INK} strokeWidth="4" transform="rotate(6 70 210)" />
    <rect x="212" y="205" width="36" height="190" rx="17" fill={shirt} stroke={INK} strokeWidth="4" transform="rotate(-6 230 210)" />
    <circle cx="150" cy="105" r="62" fill={skin} stroke={INK} strokeWidth="4" />
    <path d="M90 100 Q88 38 150 36 Q212 38 210 100 Q196 60 150 58 Q104 60 90 100 Z" fill={hair} stroke={INK} strokeWidth="3" />
    <circle cx="127" cy="104" r="5" fill={INK} />
    <circle cx="173" cy="104" r="5" fill={INK} />
    <path d="M134 148 Q150 158 166 148" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
  </g>
);

const Character: React.FC<{who: 'jensen' | 'alice' | 'agent' | 'generic'; x: number; y: number; s?: number; flip?: boolean}> = ({who, ...rest}) => {
  if (who === 'jensen') return <JensenFigure {...rest} />;
  if (who === 'alice') return <AliceFigure {...rest} />;
  if (who === 'agent') return <AgentFigure {...rest} />;
  return <GenericFigure {...rest} />;
};

// ---------------- SMALL SVG HELPERS ----------------
const Sun: React.FC<{x: number; y: number; r?: number; color?: string}> = ({x, y, r = 70, color = AMBER}) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={color} stroke={INK} strokeWidth="4" />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i * Math.PI) / 4;
      return <line key={i} x1={x + Math.cos(a) * (r + 12)} y1={y + Math.sin(a) * (r + 12)} x2={x + Math.cos(a) * (r + 34)} y2={y + Math.sin(a) * (r + 34)} stroke={INK} strokeWidth="5" strokeLinecap="round" />;
    })}
  </g>
);

const Cloud: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#FFFDF4" stroke={INK} strokeWidth="4">
    <ellipse cx="0" cy="0" rx="70" ry="34" />
    <ellipse cx="55" cy="-14" rx="52" ry="30" />
    <ellipse cx="-58" cy="-10" rx="46" ry="26" />
  </g>
);

const Bubble: React.FC<{x: number; y: number; w?: number; text: string; size?: number}> = ({x, y, w = 260, text, size = 52}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-70} width={w} height={96} rx={34} fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <path d="M-30 26 L-52 78 L4 26 Z" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <text x={0} y={-6} textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize={size} fill={INK}>{text}</text>
  </g>
);

const SceneFrame: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg = PAPER}) => (
  <svg viewBox="0 0 1920 740" width="1920" height="740" style={{display: 'block'}}>
    <defs>
      <pattern id="paperDots" width="46" height="46" patternUnits="userSpaceOnUse">
        <circle cx="8" cy="8" r="2.2" fill={INK} opacity="0.05" />
        <circle cx="30" cy="28" r="1.8" fill={INK} opacity="0.04" />
      </pattern>
    </defs>
    <rect width="1920" height="740" fill={bg} />
    <rect width="1920" height="740" fill="url(#paperDots)" />
    {children}
  </svg>
);

// ---------------- SCENE TEMPLATES (one per TemplateKey) ----------------
// Each renders a flat paper-cartoon SVG, 1920x740. `p` = 0..1 progress inside
// the shot, used for tiny motion (flicker, drift, line-drawing).
type TemplateProps = {shot: Shot; p: number};

const DinnerScene: React.FC<TemplateProps> = ({p}) => (
  <SceneFrame bg="#E3D3AC">
    <rect x="0" y="0" width="1920" height="470" fill="#DCC9A0" />
    <rect x="120" y="70" width="420" height="300" rx="10" fill="#2E3A4A" stroke={INK} strokeWidth="5" />
    <rect x="120" y="70" width="420" height="300" rx="10" fill="none" stroke="#FFFDF4" strokeWidth="3" opacity="0.4" />
    <circle cx="330" cy="180" r="62" fill="#F3ECDA" stroke={INK} strokeWidth="4" />
    <circle cx="330" cy="180" r="40" fill="#D9A441" stroke={INK} strokeWidth="3" />
    <rect x="1420" y="90" width="330" height="240" rx="10" fill="#B7C9D6" stroke={INK} strokeWidth="5" />
    <circle cx="1585" cy="180" r="46" fill={AMBER} stroke={INK} strokeWidth="4" />
    <rect x="150" y="520" width="1620" height="34" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
    <rect x="150" y="554" width="1620" height="130" fill="#EDE3C8" stroke={INK} strokeWidth="5" />
    <JensenFigure x={430} y={250} s={0.9} />
    <AliceFigure x={1180} y={250} s={0.9} flip />
    <g>
      <rect x="880" y="470" width="16" height="70" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
      <ellipse cx="888" cy="462" rx="12" ry={16 + Math.sin(p * 12) * 3} fill={AMBER} stroke={INK} strokeWidth="3" />
      <rect x="960" y="470" width="16" height="70" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
      <ellipse cx="968" cy="462" rx="12" ry={16 + Math.cos(p * 12) * 3} fill={AMBER} stroke={INK} strokeWidth="3" />    </g>
    <g stroke={INK} strokeWidth="3" fill="#FFFDF4">
      <path d="M772 470 L798 470 L798 500 Q798 516 785 516 L779 516 Q766 516 766 500 Z" />
      <path d="M1122 470 L1148 470 L1148 500 Q1148 516 1135 516 L1129 516 Q1116 516 1116 500 Z" />
    </g>
    <g stroke={INK} strokeWidth="3">
      <line x1="785" y1="516" x2="785" y2="536" />
      <line x1="1135" y1="516" x2="1135" y2="536" />
      <line x1="772" y1="536" x2="798" y2="536" />
      <line x1="1122" y1="536" x2="1148" y2="536" />
    </g>
    <ellipse cx="785" cy="492" rx="13" ry="8" fill="#B8352A" />
    <ellipse cx="1135" cy="492" rx="13" ry="8" fill="#B8352A" />
    <text x="960" y="706" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={MUTED}>Singapore — a quiet dinner</text>
  </SceneFrame>
);

const PhoneScene: React.FC<TemplateProps> = ({shot}) => {
  const who = shotCharacter(shot);
  return (
    <SceneFrame>
      <Sun x={1650} y={130} r={58} />
      <Cloud x={320} y={130} s={0.9} />
      <Character who={who} x={330} y={220} s={1.15} />
      <g transform="translate(1180 150) rotate(-4)">
        <rect x="0" y="0" width="330" height="520" rx="44" fill="#211D16" stroke={INK} strokeWidth="6" />
        <rect x="22" y="26" width="286" height="400" rx="20" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <circle cx="165" cy="180" r="70" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <path d="M125 180 L155 210 L205 150" fill="none" stroke={GREEN} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
        <text x="165" y="330" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="54" fill={INK}>ring… ring…</text>
        <circle cx="165" cy="468" r="22" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      </g>
      <Bubble x={760} y={330} w={200} text="?" size={64} />
    </SceneFrame>
  );
};

const AirplaneScene: React.FC<TemplateProps> = ({p}) => {
  const x = 200 + p * 900;
  return (
    <SceneFrame bg="#C7DCE8">
      <Sun x={1700} y={120} r={60} />
      <Cloud x={300} y={150} s={1} />
      <Cloud x={900} y={90} s={0.7} />
      <Cloud x={1400} y={240} s={0.8} />
      <g transform={`translate(${x} 330)`}>
        <ellipse cx="0" cy="0" rx="330" ry="52" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <path d="M-40 -40 L60 -160 L150 -160 L60 -20 Z" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <path d="M-40 30 L40 130 L130 130 L40 40 Z" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <path d="M-330 -8 L-260 -60 L-240 -60 L-290 0 Z" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <circle cx="-180" cy="-8" r="13" fill={BLUE} stroke={INK} strokeWidth="3" />
        <circle cx="-110" cy="-8" r="13" fill={BLUE} stroke={INK} strokeWidth="3" />
        <circle cx="-40" cy="-8" r="13" fill={BLUE} stroke={INK} strokeWidth="3" />
        <text x="120" y="14" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="40" fill={INK}>NVIDIA</text>
      </g>
      <rect x="0" y="640" width="1920" height="100" fill={GREEN} stroke={INK} strokeWidth="4" />
    </SceneFrame>
  );
};

const SchoolScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#DCE8D2">
    <Sun x={1700} y={120} r={56} />
    <rect x="560" y="180" width="800" height="420" fill="#E8DCC2" stroke={INK} strokeWidth="6" />
    <path d="M520 190 L960 70 L1400 190 Z" fill={RED} stroke={INK} strokeWidth="6" />
    <rect x="940" y="60" width="8" height="60" fill={INK} />
    <path d="M948 60 L1010 78 L948 96 Z" fill={AMBER} stroke={INK} strokeWidth="3" />
    {[640, 800, 960, 1120, 1280].map((x) => (
      <rect key={x} x={x} y="300" width="60" height="300" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    ))}
    <rect x="860" y="470" width="200" height="130" fill="#5B4632" stroke={INK} strokeWidth="5" />
    <GenericFigure x={330} y={280} s={0.8} shirt={BLUE} />
    <GenericFigure x={1420} y={280} s={0.8} shirt={AMBER} flip />
    <text x="960" y="250" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="64" fill={INK}>SCHOOL</text>
  </SceneFrame>
);

const DinerScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#EADFC6">
    <rect x="0" y="0" width="1920" height="740" fill="#EADFC6" />
    <rect x="120" y="60" width="560" height="120" rx="16" fill={RED} stroke={INK} strokeWidth="6" />
    <text x="400" y="140" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="72" fill="#FFFDF4">DINER</text>
    <rect x="120" y="420" width="1680" height="40" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
    <rect x="120" y="460" width="1680" height="180" fill="#5B4632" stroke={INK} strokeWidth="5" />
    {[300, 620, 940, 1260, 1580].map((x) => (
      <g key={x}>
        <rect x={x - 8} y="470" width="16" height="170" fill={INK} />
        <ellipse cx={x} cy="470" rx="70" ry="20" fill={RED} stroke={INK} strokeWidth="4" />
      </g>
    ))}
    <JensenFigure x={330} y={-20} s={0.85} />
    <GenericFigure x={1180} y={-20} s={0.85} shirt="#7A6A8A" flip />
    <g>
      <rect x="820" y="330" width="90" height="90" rx="10" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <path d="M865 330 L865 300 M840 300 Q865 280 890 300" stroke={INK} strokeWidth="4" fill="none" />
      <text x="865" y="388" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="36" fill={INK}>3</text>
    </g>
    <text x="960" y="700" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={MUTED}>coffee, 3 a.m. — the Denny's table</text>
  </SceneFrame>
);

const ChipScene: React.FC<TemplateProps> = ({shot}) => {
  const banned = /ban|red x|closed gate/i.test(shot.visual);
  return (
    <SceneFrame bg="#D8DEE2">
      <rect x="120" y="90" width="420" height="220" fill="#B9C4CC" stroke={INK} strokeWidth="5" />
      <rect x="180" y="130" width="300" height="140" fill="#E8EEF1" stroke={INK} strokeWidth="4" />
      <text x="330" y="210" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={INK}>FAB</text>
      <rect x="1400" y="90" width="420" height="220" fill="#B9C4CC" stroke={INK} strokeWidth="5" />
      <circle cx="1610" cy="200" r="70" fill={AMBER} stroke={INK} strokeWidth="4" />
      <path d="M1610 140 L1610 260 M1550 200 L1670 200" stroke={INK} strokeWidth="5" />
      <g transform="translate(960 370)">
        <rect x="-190" y="-150" width="380" height="380" rx="26" fill="#1E2A33" stroke={INK} strokeWidth="7" />
        <rect x="-130" y="-90" width="260" height="260" rx="14" fill="#2E5C46" stroke={AMBER} strokeWidth="5" />
        <text x="0" y="30" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="92" fill="#FFFDF4">H100</text>
        <text x="0" y="110" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="40" fill={AMBER}>NVIDIA</text>
        {[-150, -75, 0, 75, 150].map((o) => (
          <g key={o}>
            <rect x={o - 16} y="-196" width="32" height="46" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
            <rect x={o - 16} y="150" width="32" height="46" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
            <rect x="-196" y={o - 16} width="46" height="32" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
            <rect x="150" y={o - 16} width="46" height="32" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
          </g>
        ))}
        {banned && (
          <g stroke={RED} strokeWidth="26" strokeLinecap="round">
            <line x1="-150" y1="-150" x2="150" y2="150" />
            <line x1="150" y1="-150" x2="-150" y2="150" />
          </g>
        )}
      </g>
    </SceneFrame>
  );
};

const ServerScene: React.FC<TemplateProps> = ({p}) => (
  <SceneFrame bg="#2B3440">
    {[260, 760, 1260].map((x, i) => (
      <g key={x}>
        <rect x={x} y="80" width="380" height="560" rx="12" fill="#1B2129" stroke="#FFFDF4" strokeWidth="5" />
        {[140, 240, 340, 440, 540].map((y, j) => (
          <g key={y}>
            <rect x={x + 30} y={y} width="320" height="64" rx="8" fill="#2E3A48" stroke={INK} strokeWidth="3" />
            <circle cx={x + 60} cy={y + 32} r="10" fill={(i + j + Math.floor(p * 6)) % 3 === 0 ? RED : (i + j) % 2 === 0 ? GREEN : AMBER} />
            <rect x={x + 90} y={y + 22} width="180" height="10" rx="5" fill="#5B6B7D" />
            <rect x={x + 90} y={y + 42} width="120" height="10" rx="5" fill="#5B6B7D" />
          </g>
        ))}
      </g>
    ))}
    <text x="960" y="700" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="46" fill="#FFFDF4">the data centre — thousands of GPUs, humming</text>
  </SceneFrame>
);

const StageScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#EAD9C2">
    <rect x="0" y="0" width="240" height="740" fill={RED} stroke={INK} strokeWidth="4" />
    <rect x="1680" y="0" width="240" height="740" fill={RED} stroke={INK} strokeWidth="4" />
    <rect x="240" y="0" width="1440" height="480" fill="#F3ECDA" stroke={INK} strokeWidth="4" />
    <rect x="820" y="330" width="280" height="150" fill="#5B4632" stroke={INK} strokeWidth="5" />
    <rect x="820" y="330" width="280" height="26" fill="#7A6248" stroke={INK} strokeWidth="4" />
    <JensenFigure x={810} y={-30} s={0.95} />
    <rect x="1330" y="120" width="180" height="120" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <text x="1420" y="195" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={INK}>GTC</text>
    {Array.from({length: 12}).map((_, i) => (
      <g key={i}>
        <circle cx={340 + i * 112} cy={620} r="42" fill="#C9BFA6" stroke={INK} strokeWidth="4" />
        <path d={`M${298 + i * 112} 740 L${298 + i * 112} 668 Q${340 + i * 112} 640 ${382 + i * 112} 668 L${382 + i * 112} 740 Z`} fill="#8A8578" stroke={INK} strokeWidth="4" />
      </g>
    ))}
  </SceneFrame>
);

const OfficeScene: React.FC<TemplateProps> = ({shot}) => {
  const who = shotCharacter(shot);
  return (
    <SceneFrame>
      <rect x="1300" y="80" width="480" height="300" fill="#B7D3E0" stroke={INK} strokeWidth="5" />
      <rect x="1380" y="200" width="90" height="180" fill="#8FA8B8" stroke={INK} strokeWidth="4" />
      <rect x="1520" y="140" width="90" height="240" fill="#8FA8B8" stroke={INK} strokeWidth="4" />
      <rect x="1660" y="240" width="80" height="140" fill="#8FA8B8" stroke={INK} strokeWidth="4" />
      <rect x="120" y="470" width="1100" height="36" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
      <rect x="150" y="506" width="60" height="180" fill="#5B4632" stroke={INK} strokeWidth="4" />
      <rect x="1130" y="506" width="60" height="180" fill="#5B4632" stroke={INK} strokeWidth="4" />
      <g transform="rotate(-8 700 440)">
        <rect x="560" y="400" width="300" height="70" rx="6" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <line x1="580" y1="425" x2="840" y2="425" stroke={INK} strokeWidth="3" />
        <line x1="580" y1="448" x2="800" y2="448" stroke={INK} strokeWidth="3" />
      </g>
      <g transform="rotate(6 1000 450)">
        <rect x="900" y="410" width="260" height="70" rx="6" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <line x1="920" y1="435" x2="1140" y2="435" stroke={INK} strokeWidth="3" />
        <line x1="920" y1="458" x2="1100" y2="458" stroke={INK} strokeWidth="3" />
      </g>
      <g>
        <rect x="300" y="380" width="60" height="90" fill="#2E5C46" stroke={INK} strokeWidth="4" />
        <rect x="330" y="330" width="10" height="50" fill={INK} />
        <ellipse cx="335" cy="322" rx="16" ry="10" fill={AMBER} stroke={INK} strokeWidth="3" />
      </g>
      <Character who={who} x={1420} y={180} s={1} flip />
    </SceneFrame>
  );
};

const DCScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#C7D3DE">
    <Sun x={1480} y={120} r={54} />
    <Cloud x={300} y={120} s={0.8} />
    <rect x="560" y="560" width="800" height="40" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
    <rect x="620" y="500" width="680" height="60" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
    <rect x="680" y="440" width="560" height="60" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
    {[700, 820, 940, 1060, 1180].map((x) => (
      <rect key={x} x={x} y="300" width="46" height="140" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    ))}
    <path d="M760 300 Q960 80 1160 300 Z" fill="#FFFDF4" stroke={INK} strokeWidth="6" />
    <circle cx="960" cy="215" r="34" fill={AMBER} stroke={INK} strokeWidth="4" />
    <rect x="1292" y="100" width="12" height="340" fill={INK} />
    <path d="M1304 100 L1362 116 L1304 132 Z" fill={RED} stroke={INK} strokeWidth="3" />
    <rect x="120" y="660" width="1680" height="26" fill={GREEN} stroke={INK} strokeWidth="4" />
    <text x="960" y="140" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>WASHINGTON, D.C.</text>
  </SceneFrame>
);

const SingaporeScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#D6E4EE">
    <Sun x={300} y={130} r={58} />
    <rect x="0" y="560" width="1920" height="180" fill="#5B8CA3" stroke={INK} strokeWidth="4" />
    <g fill="#8FA8B8" stroke={INK} strokeWidth="5">
      <rect x="180" y="300" width="130" height="260" />
      <rect x="360" y="200" width="130" height="360" />
      <rect x="540" y="330" width="110" height="230" />
      <rect x="1250" y="240" width="130" height="320" />
      <rect x="1430" y="160" width="130" height="400" />
      <rect x="1610" y="300" width="130" height="260" />
    </g>
    <g>
      <rect x="760" y="330" width="60" height="230" fill="#8FA8B8" stroke={INK} strokeWidth="5" />
      <rect x="940" y="330" width="60" height="230" fill="#8FA8B8" stroke={INK} strokeWidth="5" />
      <rect x="1120" y="330" width="60" height="230" fill="#8FA8B8" stroke={INK} strokeWidth="5" />
      <path d="M700 330 Q960 220 1240 330 L1240 300 Q960 180 700 300 Z" fill="#B9C9D6" stroke={INK} strokeWidth="5" />
    </g>
    <g transform="translate(880 620)">
      <rect x="0" y="-30" width="180" height="36" rx="8" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <rect x="20" y="-58" width="50" height="30" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <text x="90" y="-2" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="30" fill={INK}>ship</text>
    </g>
    <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>SINGAPORE</text>
  </SceneFrame>
);

const ChartScene: React.FC<TemplateProps> = ({p}) => {
  const pts: Array<[number, number]> = [[240, 200], [480, 260], [720, 210], [960, 300], [1200, 380], [1440, 560], [1680, 620]];
  const path = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  const totalLen = 1900;
  return (
    <SceneFrame>
      <rect x="180" y="80" width="1560" height="560" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
      {[180, 280, 380, 480, 580].map((y) => (
        <line key={y} x1="200" y1={y} x2="1720" y2={y} stroke={INK} strokeWidth="2" opacity="0.15" />
      ))}
      <path d={path} fill="none" stroke={RED} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={totalLen} strokeDashoffset={totalLen * (1 - p)} />
      <circle cx="1680" cy="620" r="16" fill={RED} stroke={INK} strokeWidth="4" />
      <text x="260" y="150" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={INK}>$NVDA</text>
      <text x="1440" y="150" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={RED}>▼ CRASH</text>
    </SceneFrame>
  );
};

const ChairScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#3A352E">
    <path d="M760 0 L1160 0 L1360 740 L560 740 Z" fill="#F3ECDA" opacity="0.22" />
    <g>
      <rect x="880" y="240" width="160" height="180" rx="14" fill="#8A5A3B" stroke={INK} strokeWidth="6" />
      <rect x="860" y="420" width="200" height="30" rx="10" fill="#8A5A3B" stroke={INK} strokeWidth="6" />
      <rect x="880" y="450" width="20" height="150" fill="#5B4632" stroke={INK} strokeWidth="4" />
      <rect x="1020" y="450" width="20" height="150" fill="#5B4632" stroke={INK} strokeWidth="4" />
      <rect x="860" y="590" width="200" height="16" fill="#5B4632" stroke={INK} strokeWidth="4" />
    </g>
    <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="58" fill="#FFFDF4">the empty chair</text>
    <text x="960" y="690" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill="#D8CFB8">someone did not show up</text>
  </SceneFrame>
);

const CourtScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#E4DCC6">
    <rect x="560" y="180" width="800" height="90" fill="#5B4632" stroke={INK} strokeWidth="6" />
    <rect x="600" y="270" width="720" height="330" fill="#7A6248" stroke={INK} strokeWidth="5" />
    <GenericFigure x={810} y={-40} s={0.9} shirt={INK} hair="#C9C4B8" />
    <rect x="120" y="120" width="180" height="120" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <path d="M150 140 L270 140 M150 165 L270 165 M150 190 L230 190" stroke={INK} strokeWidth="4" />
    <rect x="1620" y="120" width="180" height="120" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <circle cx="1710" cy="180" r="34" fill={RED} stroke={INK} strokeWidth="4" />
    <g transform="translate(1420 480)">
      <rect x="0" y="0" width="120" height="26" rx="10" fill="#8A5A3B" stroke={INK} strokeWidth="4" transform="rotate(-20 60 13)" />
      <rect x="52" y="20" width="16" height="70" fill="#8A5A3B" stroke={INK} strokeWidth="4" />
      <rect x="30" y="86" width="60" height="18" rx="6" fill="#8A5A3B" stroke={INK} strokeWidth="4" />
    </g>
    <text x="960" y="660" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="46" fill={INK}>the hearing — under oath</text>
  </SceneFrame>
);

const MoneyScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#E3E8D2">
    <Sun x={1650} y={120} r={52} />
    {[
      {x: 240, y: 420, r: -6}, {x: 560, y: 470, r: 4}, {x: 880, y: 400, r: -3},
      {x: 1200, y: 470, r: 5}, {x: 1480, y: 420, r: -5},
    ].map(({x, y, r}, i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x="0" y="-70" width="220" height="90" rx="8" fill="#7BA05B" stroke={INK} strokeWidth="5" />
        <rect x="0" y="-150" width="220" height="90" rx="8" fill="#7BA05B" stroke={INK} strokeWidth="5" />
        <rect x="0" y="-230" width="220" height="90" rx="8" fill="#7BA05B" stroke={INK} strokeWidth="5" />
        <circle cx="110" cy="-25" r="30" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <text x="110" y="-12" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={INK}>$</text>
        <circle cx="110" cy="-105" r="30" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <text x="110" y="-92" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={INK}>$</text>
        <circle cx="110" cy="-185" r="30" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <text x="110" y="-172" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={INK}>$</text>
      </g>
    ))}
    {[700, 820, 940, 1060, 1180].map((x, i) => (
      <g key={x}>
        <ellipse cx={x} cy="640" rx="52" ry="16" fill={AMBER} stroke={INK} strokeWidth="4" />
        <ellipse cx={x} cy={620 - i * 4} rx="52" ry="16" fill="#E8C25A" stroke={INK} strokeWidth="4" />
        <text x={x} y={626 - i * 4} textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="28" fill={INK}>$</text>
      </g>
    ))}
    <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="58" fill={INK}>billions, in paper</text>
  </SceneFrame>
);

const MapScene: React.FC<TemplateProps> = ({p}) => {
  const ax = 420 + p * 1000;
  const ay = 330 - Math.sin(p * Math.PI) * 140;
  return (
    <SceneFrame bg="#C7DCE8">
      <g fill="#7BA05B" stroke={INK} strokeWidth="5">
        <ellipse cx="420" cy="300" rx="240" ry="180" />
        <ellipse cx="700" cy="420" rx="150" ry="110" />
        <ellipse cx="1450" cy="280" rx="230" ry="170" />
        <ellipse cx="1250" cy="480" rx="130" ry="90" />
      </g>
      <path d="M420 300 Q960 120 1450 280" fill="none" stroke={RED} strokeWidth="7" strokeDasharray="18 14" />
      <circle cx="420" cy="300" r="18" fill={RED} stroke={INK} strokeWidth="4" />
      <circle cx="1450" cy="280" r="18" fill={BLUE} stroke={INK} strokeWidth="4" />
      <text x="420" y="540" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="48" fill={INK}>CHINA</text>
      <text x="1450" y="620" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="48" fill={INK}>AMERICA</text>
      <g transform={`translate(${ax} ${ay})`}>
        <path d="M-34 0 L30 0 L16 -14 L30 0 L16 14 Z" fill={INK} />
      </g>
      <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>across the world, in secret</text>
    </SceneFrame>
  );
};

const LabScene: React.FC<TemplateProps> = ({shot}) => {
  const who = shotCharacter(shot);
  return (
    <SceneFrame bg="#DCE8E2">
      <rect x="120" y="90" width="700" height="300" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
      <text x="470" y="170" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>E = mc²</text>
      <text x="470" y="250" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>H100 × 10,000</text>
      <text x="470" y="330" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={MUTED}>train the model…</text>
      <rect x="1000" y="480" width="800" height="36" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
      <g>
        <rect x="1108" y="360" width="24" height="60" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <circle cx="1120" cy="448" r="40" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <ellipse cx="1120" cy="458" rx="26" ry="14" fill={GREEN} stroke={INK} strokeWidth="3" />
      </g>
      <g>
        <rect x="1260" y="360" width="46" height="120" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <ellipse cx="1283" cy="450" rx="30" ry="14" fill={AMBER} stroke={INK} strokeWidth="3" />
      </g>
      <g>
        <path d="M1452 480 L1470 380 L1488 480 Z" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <ellipse cx="1470" cy="452" rx="22" ry="12" fill={RED} stroke={INK} strokeWidth="3" />
      </g>
      <Character who={who === 'generic' ? 'generic' : who} x={180} y={370} s={0.8} />
    </SceneFrame>
  );
};

const NewsScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#E8E2D2">
    <g transform="translate(960 330)">
      <rect x="-420" y="-190" width="840" height="470" rx="20" fill="#211D16" stroke={INK} strokeWidth="6" />
      <rect x="-390" y="-160" width="780" height="360" rx="10" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
      <rect x="-390" y="120" width="780" height="80" fill={RED} stroke={INK} strokeWidth="4" />
      <text x="0" y="178" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill="#FFFDF4">BREAKING NEWS</text>
      <circle cx="-180" cy="20" r="70" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <path d="M-180 -20 L-140 30 L-220 30 Z" fill={AMBER} stroke={INK} strokeWidth="3" />
      <text x="80" y="-20" fontFamily={FONT_STACK} fontWeight={700} fontSize="60" fill={INK}>the chips…</text>
      <text x="80" y="60" fontFamily={FONT_STACK} fontWeight={700} fontSize="60" fill={INK}>the ban…</text>
      <rect x="-60" y="280" width="120" height="60" fill="#211D16" stroke={INK} strokeWidth="4" />
    </g>
    <g transform="translate(320 600) rotate(-6)">
      <rect x="0" y="0" width="280" height="110" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <text x="140" y="66" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={INK}>THE PAPER</text>
    </g>
  </SceneFrame>
);

const PortScene: React.FC<TemplateProps> = ({p}) => {
  const x = 150 + p * 500;
  return (
    <SceneFrame bg="#C7D3DE">
      <Sun x={1650} y={120} r={54} />
      <rect x="0" y="520" width="1920" height="220" fill="#5B8CA3" stroke={INK} strokeWidth="4" />
      <g transform={`translate(${x} 480)`}>
        <rect x="0" y="0" width="760" height="70" rx="10" fill="#3A352E" stroke={INK} strokeWidth="5" />
        <rect x="40" y="-70" width="150" height="70" fill={RED} stroke={INK} strokeWidth="4" />
        <rect x="200" y="-70" width="150" height="70" fill={AMBER} stroke={INK} strokeWidth="4" />
        <rect x="360" y="-70" width="150" height="70" fill={BLUE} stroke={INK} strokeWidth="4" />
        <rect x="120" y="-140" width="150" height="70" fill={GREEN} stroke={INK} strokeWidth="4" />
        <rect x="280" y="-140" width="150" height="70" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <rect x="620" y="-120" width="90" height="120" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      </g>
      <g>
        <rect x="1420" y="120" width="26" height="400" fill={AMBER} stroke={INK} strokeWidth="4" />
        <path d="M1420 120 L1620 220 L1420 220 Z" fill={AMBER} stroke={INK} strokeWidth="4" />
        <line x1="1560" y1="195" x2="1560" y2="300" stroke={INK} strokeWidth="5" />
        <rect x="1500" y="300" width="120" height="60" fill={RED} stroke={INK} strokeWidth="4" />
      </g>
      <text x="960" y="80" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="54" fill={INK}>the port — containers, no questions</text>
    </SceneFrame>
  );
};

const CarScene: React.FC<TemplateProps> = ({p}) => {
  const x = 1200 - p * 500;
  return (
    <SceneFrame bg="#DCE4EA">
      <Sun x={300} y={120} r={54} />
      <rect x="0" y="560" width="1920" height="180" fill="#8A8578" stroke={INK} strokeWidth="4" />
      <line x1="0" y1="650" x2="1920" y2="650" stroke="#FFFDF4" strokeWidth="10" strokeDasharray="80 60" />
      <g transform={`translate(${x} 470)`}>
        <rect x="0" y="0" width="420" height="70" rx="24" fill={RED} stroke={INK} strokeWidth="5" />
        <path d="M80 -70 L120 -70 L160 0 L40 0 Z" fill={RED} stroke={INK} strokeWidth="5" />
        <rect x="180" y="-60" width="150" height="60" rx="8" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
        <circle cx="100" cy="70" r="42" fill="#211D16" stroke={INK} strokeWidth="4" />
        <circle cx="320" cy="70" r="42" fill="#211D16" stroke={INK} strokeWidth="4" />
        <circle cx="100" cy="70" r="16" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
        <circle cx="320" cy="70" r="16" fill="#C9CDD2" stroke={INK} strokeWidth="3" />
      </g>
      <g>
        <rect x="150" y="180" width="60" height="380" fill={INK} />
        <rect x="90" y="180" width="180" height="130" rx="10" fill="#FFFDF4" stroke={INK} strokeWidth="5" />
        <text x="180" y="240" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="42" fill={INK}>BORDER</text>
        <text x="180" y="290" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="36" fill={RED}>STOP</text>
      </g>
    </SceneFrame>
  );
};

const HomeScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#DCE8D2">
    <Sun x={1650} y={120} r={56} />
    <Cloud x={350} y={130} s={0.9} />
    <rect x="0" y="600" width="1920" height="140" fill={GREEN} stroke={INK} strokeWidth="4" />
    <g>
      <rect x="700" y="300" width="520" height="300" fill="#E8DCC2" stroke={INK} strokeWidth="6" />
      <path d="M660 310 L960 150 L1260 310 Z" fill={RED} stroke={INK} strokeWidth="6" />
      <rect x="900" y="420" width="120" height="180" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
      <rect x="740" y="360" width="120" height="120" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
      <rect x="1060" y="360" width="120" height="120" fill="#B7D3E0" stroke={INK} strokeWidth="4" />
    </g>
    <g>
      <rect x="1420" y="380" width="30" height="220" fill="#5B4632" stroke={INK} strokeWidth="4" />
      <circle cx="1435" cy="330" r="90" fill={GREEN} stroke={INK} strokeWidth="4" />
    </g>
    <GenericFigure x={380} y={280} s={0.85} shirt={BLUE} />
    <GenericFigure x={1560} y={280} s={0.85} shirt={AMBER} flip />
  </SceneFrame>
);

const DocumentScene: React.FC<TemplateProps> = ({shot}) => {
  const v = shot.visual.toLowerCase();
  const stamp = /recruited/i.test(shot.visual) ? 'RECRUITED' : /classified/i.test(shot.visual) ? 'CLASSIFIED' : /secret/i.test(shot.visual) ? 'SECRET' : 'FILE';
  const isFolder = hasWord(v, 'folder');
  return (
    <SceneFrame bg="#E7DFC8">
      <g transform="translate(960 350) rotate(-2)">
        {isFolder ? (
          <g>
            <rect x="-330" y="-180" width="660" height="420" rx="14" fill="#D9A441" stroke={INK} strokeWidth="6" />
            <rect x="-330" y="-180" width="660" height="80" rx="14" fill="#C98F2E" stroke={INK} strokeWidth="5" />
            <rect x="-280" y="-60" width="560" height="240" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
            <text x="0" y="-120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>ALICE HUANG</text>
            <line x1="-240" y1="0" x2="240" y2="0" stroke={INK} strokeWidth="3" />
            <line x1="-240" y1="50" x2="240" y2="50" stroke={INK} strokeWidth="3" />
            <line x1="-240" y1="100" x2="180" y2="100" stroke={INK} strokeWidth="3" />
          </g>
        ) : (
          <g>
            <rect x="-300" y="-220" width="600" height="440" fill="#FFFDF4" stroke={INK} strokeWidth="6" />
            <line x1="-240" y1="-140" x2="240" y2="-140" stroke={INK} strokeWidth="4" />
            <line x1="-240" y1="-80" x2="240" y2="-80" stroke={INK} strokeWidth="3" />
            <line x1="-240" y1="-20" x2="240" y2="-20" stroke={INK} strokeWidth="3" />
            <line x1="-240" y1="40" x2="240" y2="40" stroke={INK} strokeWidth="3" />
            <line x1="-240" y1="100" x2="120" y2="100" stroke={INK} strokeWidth="3" />
            <text x="0" y="180" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="40" fill={MUTED}>— memo —</text>
          </g>
        )}
        <g transform="rotate(12 180 120)">
          <rect x="60" y="70" width="260" height="90" rx="8" fill="none" stroke={RED} strokeWidth="7" />
          <text x="190" y="130" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={RED}>{stamp}</text>
        </g>
      </g>
      <g transform="translate(320 560) rotate(-8)">
        <rect x="0" y="0" width="220" height="130" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <line x1="20" y1="35" x2="200" y2="35" stroke={INK} strokeWidth="3" />
        <line x1="20" y1="70" x2="170" y2="70" stroke={INK} strokeWidth="3" />
        <line x1="20" y1="100" x2="200" y2="100" stroke={INK} strokeWidth="3" />
      </g>
      <g transform="translate(1420 560) rotate(7)">
        <rect x="0" y="0" width="220" height="130" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
        <line x1="20" y1="35" x2="200" y2="35" stroke={INK} strokeWidth="3" />
        <line x1="20" y1="70" x2="170" y2="70" stroke={INK} strokeWidth="3" />
        <line x1="20" y1="100" x2="200" y2="100" stroke={INK} strokeWidth="3" />
      </g>
    </SceneFrame>
  );
};
const hasWord = (v: string, w: string) => new RegExp(`\\b${w}\\b`).test(v);

const HandshakeScene: React.FC<TemplateProps> = () => (
  <SceneFrame>
    <Sun x={1650} y={130} r={54} />
    <Cloud x={300} y={130} s={0.9} />
    <GenericFigure x={420} y={220} s={1.1} shirt={BLUE} />
    <GenericFigure x={1200} y={220} s={1.1} shirt={AMBER} flip />
    <g transform="translate(960 480)">
      <path d="M-180 -40 Q-60 -70 0 -30 L60 -70 Q180 -40 180 30 Q120 90 0 70 Q-120 90 -180 30 Z" fill="#E8C39A" stroke={INK} strokeWidth="5" />
      <path d="M-60 -30 L-20 20 M-20 -40 L20 10 M20 -45 L60 0" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="-200" cy="-10" r="10" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
      <circle cx="200" cy="-10" r="10" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
    </g>
    <text x="960" y="680" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="48" fill={INK}>a deal — sealed with a handshake</text>
  </SceneFrame>
);

const SpyScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#D3D8D2">
    <rect x="120" y="140" width="560" height="400" fill="#8FA8B8" stroke={INK} strokeWidth="5" />
    <rect x="180" y="200" width="180" height="140" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <rect x="400" y="200" width="180" height="140" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <rect x="180" y="380" width="400" height="120" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
    <text x="400" y="440" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={INK}>HOTEL</text>
    <AgentFigure x={900} y={200} s={1} />
    <AgentFigure x={1330} y={200} s={1} flip />
    <g>
      <line x1="1120" y1="540" x2="1020" y2="680" stroke={INK} strokeWidth="8" />
      <line x1="1120" y1="540" x2="1220" y2="680" stroke={INK} strokeWidth="8" />
      <line x1="1120" y1="540" x2="1120" y2="680" stroke={INK} strokeWidth="8" />
      <rect x="980" y="430" width="280" height="120" rx="14" fill="#211D16" stroke={INK} strokeWidth="5" />
      <circle cx="1280" cy="490" r="52" fill="#2E5C46" stroke={INK} strokeWidth="5" />
      <circle cx="1280" cy="490" r="28" fill="#7FB3D5" stroke={INK} strokeWidth="4" />
    </g>
    <text x="960" y="80" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="54" fill={INK}>across the street — watching</text>
  </SceneFrame>
);

const BarScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#3A2E28">
    <rect x="0" y="0" width="1920" height="740" fill="#3A2E28" />
    <rect x="700" y="70" width="520" height="110" rx="14" fill="none" stroke={RED} strokeWidth="6" />
    <text x="960" y="145" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="64" fill={AMBER}>WHISKEY BAR</text>
    <rect x="120" y="180" width="1680" height="26" fill="#5B4632" stroke={INK} strokeWidth="4" />
    {[220, 420, 620, 820, 1020, 1220, 1420, 1620].map((x, i) => (
      <g key={x}>
        <rect x={x} y="100" width="52" height="80" rx="8" fill={i % 2 === 0 ? GREEN : AMBER} stroke={INK} strokeWidth="3" />
        <rect x={x + 18} y="80" width="16" height="20" fill={INK} />
      </g>
    ))}
    <rect x="120" y="480" width="1680" height="40" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
    <rect x="120" y="520" width="1680" height="180" fill="#5B4632" stroke={INK} strokeWidth="5" />
    <g>
      <path d="M820 480 L820 380 L860 380 L860 480 Z" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <ellipse cx="840" cy="440" rx="26" ry="16" fill={AMBER} stroke={INK} strokeWidth="3" />
    </g>
    <g>
      <path d="M1020 480 L1020 390 L1060 390 L1060 480 Z" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <ellipse cx="1040" cy="450" rx="26" ry="14" fill={AMBER} stroke={INK} strokeWidth="3" />
    </g>
    <GenericFigure x={330} y={180} s={0.9} shirt={BLUE} />
    <GenericFigure x={1400} y={180} s={0.9} shirt={INK} flip />
  </SceneFrame>
);

const CalendarScene: React.FC<TemplateProps> = () => (
  <SceneFrame>
    <g transform="translate(960 370)">
      <rect x="-380" y="-260" width="760" height="520" rx="18" fill="#FFFDF4" stroke={INK} strokeWidth="6" />
      <rect x="-380" y="-260" width="760" height="110" rx="18" fill={RED} stroke={INK} strokeWidth="6" />
      <text x="0" y="-185" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="64" fill="#FFFDF4">JUNE 2024</text>
      {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
        <text key={i} x={-300 + i * 100} y="-100" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="44" fill={MUTED}>{d}</text>
      ))}
      {Array.from({length: 21}).map((_, i) => {
        const cx = -300 + (i % 7) * 100;
        const cy = -20 + Math.floor(i / 7) * 85;
        const day = i + 1;
        const circled = day === 14;
        return (
          <g key={i}>
            {circled && <circle cx={cx} cy={cy - 12} r="40" fill="none" stroke={RED} strokeWidth="6" />}
            <text x={cx} y={cy} textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="46" fill={circled ? RED : INK}>{day}</text>
          </g>
        );
      })}
    </g>
  </SceneFrame>
);

const TableTalkScene: React.FC<TemplateProps> = ({shot}) => {
  const who = shotCharacter(shot);
  const bubbleText = /what do we put up/i.test(shot.text) ? 'What do we put up?'
    : /whole business/i.test(shot.text) ? 'The whole business.'
    : /who's the lender/i.test(shot.text) ? "Who's the lender?"
    : /how many/i.test(shot.text) ? 'How many?'
    : /what did this cost/i.test(shot.text) ? 'What did this cost you?' : '?';
  return (
    <SceneFrame>
      <rect x="120" y="470" width="1680" height="36" fill="#8A5A3B" stroke={INK} strokeWidth="5" />
      <rect x="120" y="506" width="1680" height="180" fill="#5B4632" stroke={INK} strokeWidth="5" />
      <Character who={who === 'agent' ? 'generic' : who} x={400} y={110} s={1} />
      <GenericFigure x={1220} y={110} s={1} flip shirt={AMBER} />
      <Bubble x={960} y={260} w={560} text={bubbleText} size={54} />
      <ellipse cx="700" cy="452" rx="30" ry="12" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
      <ellipse cx="1220" cy="452" rx="30" ry="12" fill="#FFFDF4" stroke={INK} strokeWidth="3" />
    </SceneFrame>
  );
};

const FieldScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#DCE8C8">
    <Sun x={1650} y={120} r={60} />
    <rect x="0" y="540" width="1920" height="200" fill="#8A9A5B" stroke={INK} strokeWidth="4" />
    {Array.from({length: 8}).map((_, i) => (
      <g key={i} transform={`translate(${200 + i * 200} 560)`}>
        <path d="M0 0 L0 -120 M0 -60 L-50 -110 M0 -80 L50 -130" stroke={GREEN} strokeWidth="12" strokeLinecap="round" fill="none" />
        <ellipse cx="0" cy="-130" rx="40" ry="22" fill={GREEN} stroke={INK} strokeWidth="3" />
      </g>
    ))}
    <GenericFigure x={820} y={180} s={1.05} shirt={RED} />
    <text x="960" y="80" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="54" fill={INK}>the tobacco fields — long before the chips</text>
  </SceneFrame>
);

const StandScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#F0E4C0">
    <Sun x={1650} y={120} r={54} />
    <Cloud x={320} y={120} s={0.9} />
    <rect x="0" y="600" width="1920" height="140" fill={GREEN} stroke={INK} strokeWidth="4" />
    <g>
      <path d="M620 300 L1300 300 L1240 180 L680 180 Z" fill={RED} stroke={INK} strokeWidth="5" />
      <rect x="660" y="300" width="600" height="300" fill="#E8DCC2" stroke={INK} strokeWidth="6" />
      <rect x="700" y="340" width="520" height="90" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <text x="960" y="405" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="64" fill={INK}>33¢</text>
      <rect x="700" y="460" width="520" height="110" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
      <text x="960" y="530" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={INK}>LEMONADE</text>
    </g>
    <GenericFigure x={330} y={280} s={0.85} shirt={BLUE} />
    <GenericFigure x={1420} y={280} s={0.85} shirt={AMBER} flip />
  </SceneFrame>
);

const AsteriskScene: React.FC<TemplateProps> = () => (
  <SceneFrame>
    <text x="960" y="520" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="520" fill={INK}>*</text>
    <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="52" fill={MUTED}>— a footnote in the story —</text>
  </SceneFrame>
);

const GateScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#D8DEE2">
    <rect x="0" y="120" width="1920" height="420" fill="#9AA5AD" stroke={INK} strokeWidth="5" />
    {Array.from({length: 14}).map((_, i) => (
      <rect key={i} x={140 + i * 130} y="120" width="18" height="420" fill="#6E7A82" stroke={INK} strokeWidth="3" />
    ))}
    <rect x="0" y="300" width="1920" height="24" fill="#6E7A82" stroke={INK} strokeWidth="3" />
    <g transform="translate(960 330)">
      <rect x="-260" y="-80" width="520" height="160" rx="12" fill="#FFFDF4" stroke={RED} strokeWidth="8" />
      <text x="0" y="20" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="72" fill={RED}>EXPORT BAN</text>
    </g>
    <rect x="0" y="600" width="1920" height="140" fill={GREEN} stroke={INK} strokeWidth="4" />
  </SceneFrame>
);

const SafeScene: React.FC<TemplateProps> = () => (
  <SceneFrame>
    <g transform="translate(960 380)">
      <rect x="-320" y="-260" width="640" height="520" rx="24" fill="#4A5560" stroke={INK} strokeWidth="7" />
      <rect x="-270" y="-210" width="540" height="420" rx="14" fill="#5B6B7D" stroke={INK} strokeWidth="5" />
      <circle cx="0" cy="0" r="90" fill="#C9CDD2" stroke={INK} strokeWidth="6" />
      <circle cx="0" cy="0" r="34" fill="#8A8578" stroke={INK} strokeWidth="4" />
      <line x1="0" y1="0" x2="52" y2="-52" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <rect x="-270" y="-60" width="70" height="120" rx="10" fill="#C9CDD2" stroke={INK} strokeWidth="4" />
      <rect x="200" y="-60" width="70" height="120" rx="10" fill="#C9CDD2" stroke={INK} strokeWidth="4" />
    </g>
    <GenericFigure x={1500} y={260} s={0.9} shirt={BLUE} flip />
    <text x="960" y="100" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>the safe — locked tight</text>
  </SceneFrame>
);

const KeyScene: React.FC<TemplateProps> = () => (
  <SceneFrame bg="#E8DCC2">
    <Sun x={1650} y={120} r={54} />
    <g transform="translate(960 400) rotate(-18)">
      <circle cx="-220" cy="0" r="110" fill="none" stroke={AMBER} strokeWidth="46" />
      <circle cx="-220" cy="0" r="110" fill="none" stroke={INK} strokeWidth="6" />
      <rect x="-140" y="-28" width="560" height="56" fill={AMBER} stroke={INK} strokeWidth="6" />
      <rect x="300" y="-28" width="46" height="120" fill={AMBER} stroke={INK} strokeWidth="6" />
      <rect x="380" y="-28" width="46" height="90" fill={AMBER} stroke={INK} strokeWidth="6" />
    </g>
    <GenericFigure x={330} y={280} s={0.85} shirt={BLUE} />
    <text x="960" y="120" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="56" fill={INK}>one key — to everything</text>
  </SceneFrame>
);

const TalkingScene: React.FC<TemplateProps> = ({shot}) => {
  const who = shotCharacter(shot);
  const v = shot.visual.toLowerCase();
  const question = /question mark/i.test(shot.visual);
  return (
    <SceneFrame>
      <circle cx="960" cy="330" r="300" fill="#EDE3C8" stroke={INK} strokeWidth="4" />
      <circle cx="960" cy="330" r="300" fill="none" stroke={INK} strokeWidth="2" strokeDasharray="4 10" opacity="0.4" />
      <Sun x={1650} y={130} r={50} />
      <Cloud x={280} y={140} s={0.8} />
      <Character who={who} x={810} y={170} s={1.25} />
      {question && <Bubble x={1330} y={260} w={170} text="?" size={70} />}
      {who === 'jensen' && (
        <g transform="translate(330 480)">
          <rect x="0" y="0" width="200" height="120" rx="10" fill="#1E2A33" stroke={INK} strokeWidth="4" />
          <text x="100" y="72" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="48" fill="#FFFDF4">H100</text>
        </g>
      )}
      {v.includes('customer') && (
        <g transform="translate(1420 480)">
          <rect x="0" y="0" width="220" height="120" rx="10" fill="#FFFDF4" stroke={INK} strokeWidth="4" />
          <text x="110" y="72" textAnchor="middle" fontFamily={FONT_STACK} fontWeight={700} fontSize="40" fill={INK}>CUSTOMER</text>
        </g>
      )}
    </SceneFrame>
  );
};

// ---------------- TEMPLATE DISPATCH ----------------
const TEMPLATES: Record<TemplateKey, React.FC<TemplateProps>> = {
  asterisk: AsteriskScene, gate: GateScene, safe: SafeScene, key: KeyScene,
  dinner: DinnerScene, phone: PhoneScene, airplane: AirplaneScene,
  school: SchoolScene, diner: DinerScene, chip: ChipScene, server: ServerScene,
  stage: StageScene, office: OfficeScene, dc: DCScene, singapore: SingaporeScene,
  chart: ChartScene, chair: ChairScene, court: CourtScene, money: MoneyScene,
  map: MapScene, lab: LabScene, news: NewsScene, port: PortScene, car: CarScene,
  home: HomeScene, document: DocumentScene, handshake: HandshakeScene,
  spy: SpyScene, bar: BarScene, calendar: CalendarScene, tabletalk: TableTalkScene,
  field: FieldScene, stand: StandScene, talking: TalkingScene,
};

// ---------------- ONE SHOT ----------------
const ShotView: React.FC<{shot: Shot; index: number; durationInFrames: number}> = ({shot, index, durationInFrames}) => {
  const frame = useCurrentFrame();
  const p = durationInFrames > 1 ? frame / (durationInFrames - 1) : 0;
  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.045], {extrapolateRight: 'clamp'});
  const captionIn = interpolate(frame, [0, 8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const captionY = interpolate(frame, [0, 10], [26, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const Template = TEMPLATES[classifyTemplate(shot)];
  const len = shot.text.length;
  const fontSize = len <= 60 ? 62 : len <= 100 ? 54 : len <= 150 ? 46 : 40;
  const noteOpacity =
    index === 0
      ? interpolate(frame, [0, 10, durationInFrames - 20, durationInFrames - 8], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
      : 0;

  return (
    <AbsoluteFill style={{backgroundColor: PAPER, overflow: 'hidden'}}>
      <div style={{transform: `scale(${zoom})`, transformOrigin: '50% 38%', width: 1920, height: 740}}>
        <Template shot={shot} p={p} />
      </div>

      {/* Dramatized tag */}
      {shot.dramatized && (
        <div style={{position: 'absolute', top: 22, right: 28, fontFamily: FONT_STACK, fontWeight: 700, fontSize: 34, letterSpacing: 2, color: '#FFFDF4', backgroundColor: RED, border: `3px solid ${INK}`, borderRadius: 8, padding: '4px 20px', transform: 'rotate(1.5deg)', boxShadow: '3px 3px 0 rgba(33,29,22,0.35)'}}>
          DRAMATIZED
        </div>
      )}

      {/* Opening note — over the first shot only, no extra time added */}
      {index === 0 && (
        <div style={{position: 'absolute', top: 64, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: noteOpacity, pointerEvents: 'none'}}>
          <div style={{backgroundColor: CARD, border: `4px solid ${INK}`, borderRadius: 14, boxShadow: '6px 6px 0 rgba(33,29,22,0.3)', padding: '16px 40px', maxWidth: 1180, textAlign: 'center', transform: 'rotate(-0.7deg)'}}>
            <div style={{fontFamily: FONT_STACK, fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.15}}>
              A note before we begin
            </div>
            <div style={{fontFamily: FONT_STACK, fontWeight: 700, fontSize: 34, color: MUTED, lineHeight: 1.2, marginTop: 4}}>
              Some scenes in this film are dramatized reconstructions, based on reporting and public records.
            </div>
          </div>
        </div>
      )}

      {/* Narration caption — paper card */}
      <div style={{position: 'absolute', left: 110, right: 110, bottom: 34, display: 'flex', justifyContent: 'center', opacity: captionIn, transform: `translateY(${captionY}px)`}}>
        <div style={{backgroundColor: CARD, border: `3px solid ${INK}`, borderRadius: 16, boxShadow: '5px 6px 0 rgba(33,29,22,0.28)', padding: '24px 44px', maxWidth: 1620, transform: 'rotate(-0.5deg)'}}>
          <div style={{fontFamily: FONT_STACK, fontWeight: 700, fontSize, lineHeight: 1.15, color: INK, textAlign: 'center'}}>
            {shot.text}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------- MAIN COMPOSITION ----------------
export type PaperBillionsProps = {durations?: number[]};

export const PaperBillionsRecreate: React.FC<PaperBillionsProps> = ({durations}) => {
  const durs = durations && durations.length === SHOTS.length ? durations : ESTIMATED_DURATIONS;
  const frame = useCurrentFrame();
  const total = totalFrames(durs);
  const progress = total > 0 ? frame / total : 0;

  return (
    <AbsoluteFill style={{backgroundColor: PAPER, fontFamily: FONT_STACK}}>
      <FontFace />
      {/* VO attaches here once the user records it — see VO_FILE above. */}
      {VO_FILE ? <Audio src={staticFile(VO_FILE)} /> : null}
      <Series>
        {SHOTS.map((shot, i) => (
          <Series.Sequence key={shot.id} durationInFrames={durs[i]}>
            <ShotView shot={shot} index={i} durationInFrames={durs[i]} />
          </Series.Sequence>
        ))}
      </Series>
      {/* Thin progress bar */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, backgroundColor: 'rgba(33,29,22,0.15)'}}>
        <div style={{width: `${progress * 100}%`, height: '100%', backgroundColor: RED}} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------- METADATA / TIMING SOURCE ----------------
// Runs at render time (Node). If public/paperbillions/timings.json exists it
// is THE timing source; otherwise the 160-wpm estimate is used. Dropping the
// file in later re-times every shot with no code change.
export async function paperBillionsMetadata(): Promise<{durationInFrames: number; props: PaperBillionsProps}> {
  let durations = ESTIMATED_DURATIONS;
  try {
    const fs = await import('fs');
    const path = await import('path');
    const timingsPath = path.join(process.cwd(), 'public', 'paperbillions', 'timings.json');
    if (fs.existsSync(timingsPath)) {
      const parsed = JSON.parse(fs.readFileSync(timingsPath, 'utf-8'));
      durations = durationsFromRealTimings(parsed);
    }
  } catch {
    // Missing/unreadable timings file → fall back to the estimate.
  }
  return {durationInFrames: totalFrames(durations), props: {durations}};
}

export const PAPER_BILLIONS_FPS = FPS;
export const PAPER_BILLIONS_FRAMES = ESTIMATED_TOTAL_FRAMES; // estimate; real total comes from paperBillionsMetadata
