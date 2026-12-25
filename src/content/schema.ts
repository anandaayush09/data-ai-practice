// Content format. One file per concept: src/content/<SUBJECT>/NN-slug.ts
export type Role = 'da' | 'ds' | 'ai';
export type Depth = 'working' | 'conceptual' | 'awareness';
export type DsType = 'product' | 'risk' | 'forecast' | 'genai';
/** 4 highest, 3 high, 2 medium, 1 low, 0 optional */
export type Level = 0 | 1 | 2 | 3 | 4;

export type Exercise =
  | { kind: 'python'; prompt: string; starter: string; solution: string; tests: string; packages?: string[]; bug?: true; hint?: string }
  | { kind: 'sql'; prompt: string; setup: string; starter: string; solution: string; ordered?: boolean; bug?: true; hint?: string }
  | { kind: 'sheet'; prompt: string; data: string[][]; answers: Record<string, { solution: string; expect: string }>; hint?: string }
  | { kind: 'choice'; prompt: string; code?: string; options: string[]; answer: number[]; why: string }
  | { kind: 'case'; prompt: string; steps: { ask: string; model: string }[] }
  | { kind: 'story'; prompt: string; tips: string[] }
  /** do it in real Excel or Power BI on a downloaded file, then type the results in; sql and pandas let the tests work each one out twice */
  | { kind: 'file'; prompt: string; files: string[]; checks: { ask: string; expect: string; sql: string; pandas: string }[] }
  /** the filter context explorer; the last column is the number measures add up */
  | { kind: 'explore'; prompt: string; columns: string[]; rows: string[][]; slicers: string[]; measures: import('../runtime/context').Measure[] };

export interface Concept {
  title: string;
  depth: Depth | Partial<Record<Role, Depth>>;
  /** overrides the subject's importance for a role */
  level?: Partial<Record<Role, Level>>;
  types?: DsType[];
  understand: {
    what: string;
    why?: string;
    how?: string;
    when?: string;
    alternatives?: string;
    code?: string;
    misleads?: string;
    atScale?: string;
  };
  practice?: Exercise[];
  interview: { q: string; weak: string; strong: string; points: string[] }[];
  /** [field, scenario] */
  apply?: [string, string][];
  /** [question, answer] revision cards */
  cards: [string, string][];
  /** where to read more */
  more?: string;
}

export const c = (concept: Concept) => concept;
export const r = String.raw;

/** One worked example. Tests run it and compare the result with `output`; `text` examples are not run. */
export type Example = { code: string; output: string; steps: string[] } & (
  | { kind: 'python'; packages?: string[] }
  | { kind: 'sql'; setup: string; dax?: string }
  | { kind: 'sheet'; data: string[][] }
  | { kind: 'text' }
);

/** What a lesson was compared with, and when. */
export interface Checked { source: string; url?: string; date: string }

/** The longer part of an important lesson, in src/content/deep/<SUBJECT>/<slug>.ts and loaded when needed. */
export interface Deep {
  teach: string;
  example: Example;
  /** warm-up, interview level, hard */
  practice: Exercise[];
  /** shown only in the readiness test */
  held: Exercise;
  interview: (Concept['interview'][number] & { followups?: [string, string][] })[];
  /** what the lesson was compared with */
  checked: Checked;
}

export const d = (deep: Deep) => deep;
