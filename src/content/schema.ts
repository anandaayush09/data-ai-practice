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
  | { kind: 'story'; prompt: string; tips: string[] };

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
