// ---------------- PAPER BILLIONS RECREATION — DATA + TIMING ----------------
// Single source of truth for shots and timing.
//
// SHOTS: imported directly from ~/workspace/paperbillions-recreate/script/scenes.json
// (355 shots, one per narration line). Never edit the shot list here — edit
// scenes.json and this file picks it up.
//
// TIMING: one timing source, statically bundled — no runtime fs read.
//   src/timings.json holds the REAL VO-aligned per-shot seconds
//   ({ "1": 6.8, ... }). It is imported at build time and bundled into the
//   composition, so the bundled render CANNOT silently fall back to the
//   160-wpm estimates below. REAL_DURATIONS throws loudly at import time
//   if any shot is missing or the total is not exactly 19,446 frames.
//   Estimates remain only as a reference for re-timing work.
import scenesJson from './scenes.json';
import timingsJson from './timings.json';

export type Shot = {
  id: number;
  text: string;
  visual: string;
  dramatized: boolean;
};

export const SHOTS: Shot[] = scenesJson as Shot[];

export const FPS = 25;
export const WPM = 160;
export const MIN_LINE_FRAMES = 25; // 1.0s floor

export function estimateLineFrames(shot: Shot): number {
  const words = shot.text.trim().split(/\s+/).filter(Boolean).length;
  const seconds = (words * 60) / WPM;
  return Math.max(MIN_LINE_FRAMES, Math.round(seconds * FPS));
}

/** Estimated per-shot durations (frames), in shot order. */
export function estimatedDurations(): number[] {
  return SHOTS.map(estimateLineFrames);
}

type RealTimingsInput =
  | Record<string, number>
  | {durations: Record<string, number>}
  | Array<{id: number; duration?: number; start?: number; end?: number}>
  | null
  | undefined;

/** Merge real per-line timings (seconds) over the estimates. Missing ids fall back to estimate. */
export function durationsFromRealTimings(real: RealTimingsInput): number[] {
  const est = estimatedDurations();
  if (!real) return est;
  const byId = new Map<number, number>();
  if (Array.isArray(real)) {
    for (const row of real) {
      if (!row || typeof row.id !== 'number') continue;
      if (typeof row.duration === 'number') byId.set(row.id, row.duration);
      else if (typeof row.start === 'number' && typeof row.end === 'number') {
        byId.set(row.id, Math.max(0.2, row.end - row.start));
      }
    }
  } else {
    const map = (real as {durations?: Record<string, number>}).durations ?? (real as Record<string, number>);
    for (const [k, v] of Object.entries(map)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === 'number') byId.set(id, v);
    }
  }
  return SHOTS.map((shot, i) => {
    const sec = byId.get(shot.id);
    if (sec === undefined) return est[i];
    return Math.max(MIN_LINE_FRAMES, Math.round(sec * FPS));
  });
}

/** Cumulative start frame per shot, from a durations array. */
export function shotStarts(durations: number[]): number[] {
  const starts: number[] = [];
  let acc = 0;
  for (const d of durations) {
    starts.push(acc);
    acc += d;
  }
  return starts;
}

export function totalFrames(durations: number[]): number {
  return durations.reduce((a, b) => a + b, 0);
}

export const ESTIMATED_DURATIONS: number[] = estimatedDurations();
export const ESTIMATED_TOTAL_FRAMES: number = totalFrames(ESTIMATED_DURATIONS);

// ---------------- REAL TIMINGS — STATICALLY BUNDLED ----------------
// timings.json is imported at build time (see import above), so it is part
// of the bundle — no runtime fs read, no silent estimate fallback. Throws
// loudly at import time if any shot is missing or the total is wrong.
export const REAL_DURATIONS: number[] = (() => {
  const map = timingsJson as Record<string, number>;
  const missing = SHOTS.filter((s) => typeof map[String(s.id)] !== 'number');
  if (missing.length > 0) {
    throw new Error(`[paperbillions] timings.json missing shots: ${missing.map((s) => s.id).join(',')}`);
  }
  const durs = durationsFromRealTimings(map);
  const total = totalFrames(durs);
  if (total !== 19446) {
    throw new Error(`[paperbillions] real timings total ${total} frames, expected 19446`);
  }
  return durs;
})();
export const REAL_TOTAL_FRAMES = 19446;

// ---------------- TEMPLATE CLASSIFICATION ----------------
// Maps each shot's visual description (+ narration text) to a reusable SVG
// scene template by keyword. Priority order matters — specific first.
export type TemplateKey =
  | 'asterisk' | 'gate' | 'safe' | 'key' | 'dinner' | 'phone' | 'airplane'
  | 'school' | 'diner' | 'chip' | 'server' | 'stage' | 'office' | 'dc'
  | 'singapore' | 'chart' | 'chair' | 'court' | 'money' | 'map' | 'lab'
  | 'news' | 'port' | 'car' | 'home' | 'document' | 'handshake' | 'spy'
  | 'bar' | 'calendar' | 'tabletalk' | 'field' | 'stand' | 'talking';

const has = (v: string, ...keys: string[]) => keys.some((k) => v.includes(k));
const word = (v: string, w: string) => new RegExp(`\\b${w}\\b`).test(v);

export function classifyTemplate(shot: Shot): TemplateKey {
  const v = `${shot.visual} ${shot.text}`.toLowerCase();
  if (has(v, 'asterisk')) return 'asterisk';
  if (has(v, 'export ban', 'closed gate', 'gate labeled')) return 'gate';
  if (word(v, 'safe')) return 'safe';
  if (word(v, 'key')) return 'key';
  // Person close-ups / portraits beat object keywords ("chip logo behind him").
  if (has(v, 'jensen', 'alice') && has(v, 'close-up', 'close up', 'portrait')) return 'talking';
  // Surveillance beats dinner/wine ("agents with binoculars … Jensen drinking wine").
  if (has(v, 'agent', 'surveillance', 'binocular', 'spy')) return 'spy';
  // Dinner first: "seated across a white-linen table" is a dinner scene, not tabletalk.
  if (has(v, 'restaurant', 'linen', 'wine', 'toast', 'candle', 'dinner')) return 'dinner';
  // Seated at a table with a person = conversation, not a document.
  if (has(v, 'table') && has(v, 'seated', 'sitting', 'sit across', 'opposite')) return 'tabletalk';
  if (has(v, 'phone', 'smartphone', 'telephone')) return 'phone';
  if (has(v, 'airplane', 'plane', 'flight', 'airport')) return 'airplane';
  if (has(v, 'school', 'bathroom', 'classroom', 'dorm', 'student', 'teacher')) return 'school';
  if (has(v, 'denny', 'diner')) return 'diner';
  if (has(v, 'chip', 'factory', 'fab ', 'tsmc', 'wafer', 'semiconductor')) return 'chip';
  if (has(v, 'server', 'data center', 'supercomputer', 'rack')) return 'server';
  if (has(v, 'stage', 'podium', 'audience')) return 'stage';
  if (has(v, 'capitol', 'white house', 'congress', 'senate', 'hearing', 'committee')) return 'dc';
  if (has(v, 'washington')) return 'dc';
  if (has(v, 'singapore', 'skyline')) return 'singapore';
  if (has(v, 'chart', 'stock', 'crash', 'plunge', 'graph')) return 'chart';
  if (has(v, 'chair')) return 'chair';
  if (has(v, 'court', 'judge', 'trial', 'verdict')) return 'court';
  if (has(v, 'money', 'cash', 'stacks of', 'billion')) return 'money';
  if (has(v, 'map', 'globe')) return 'map';
  if (has(v, 'lab', 'scientist', 'flask')) return 'lab';
  if (has(v, 'news', 'newspaper', 'television', 'headline')) return 'news';
  if (has(v, 'port', 'ship', 'container', 'harbor', 'cargo')) return 'port';
  if (has(v, 'car ', 'street', 'drive', 'road', 'border')) return 'car';
  if (has(v, 'lemonade')) return 'stand';
  if (has(v, 'home', 'house', 'family')) return 'home';
  if (has(v, 'whiskey', 'bar ', 'beer', 'neon sign')) return 'bar';
  if (has(v, 'calendar')) return 'calendar';
  if (has(v, 'field', 'tobacco')) return 'field';
  if (has(v, 'office', 'desk', 'boardroom', 'meeting')) return 'office';
  if (has(v, 'document', 'memo', 'folder', 'file', 'letter', 'contract', 'paper', 'notepad', 'blacklist')) return 'document';
  if (has(v, 'handshake', 'shake hands')) return 'handshake';
  if (has(v, 'agent', 'surveillance', 'binocular', 'lens', 'spy', 'camera')) return 'spy';
  if (has(v, 'table', 'lean in', 'open palms', 'arms crossed', 'interrogat', 'question mark')) return 'tabletalk';
  return 'talking';
}

/** Which recurring character (if any) a shot centres on. */
export function shotCharacter(shot: Shot): 'jensen' | 'alice' | 'agent' | 'generic' {
  const v = `${shot.visual} ${shot.text}`.toLowerCase();
  if (has(v, 'alice')) return 'alice';
  if (has(v, 'agent')) return 'agent';
  if (has(v, 'jensen')) return 'jensen';
  return 'generic';
}
