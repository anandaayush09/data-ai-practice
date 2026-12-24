import type { Concept, Depth, Level, Role } from './content/schema';
import { subjectById } from './content/subjects';

export const ROLES: { id: Role; name: string; question: string }[] = [
  { id: 'da', name: 'Data Analyst', question: 'What happened, why, and what should the business do?' },
  { id: 'ds', name: 'Data Scientist', question: 'What is likely to happen, what caused it, and how do we decide better?' },
  { id: 'ai', name: 'AI Engineer', question: 'How do we build, deploy and maintain intelligent systems?' },
];
export const DS_TYPES = { product: 'Product / decision', risk: 'Risk', forecast: 'Business / forecasting', genai: 'Applied ML / GenAI' };
export const LEVEL_NAMES = ['Optional', 'Low', 'Medium', 'High', 'Highest'];
export const DEPTH_NAMES: Record<Depth, string> = { working: 'Working', conceptual: 'Conceptual', awareness: 'Awareness' };
const RANK: Depth[] = ['awareness', 'conceptual', 'working'];

type C = Concept & { subject: string };

export function levelFor(c: C, roles: Role[], dsType = ''): Level {
  const subject = subjectById.get(c.subject)!;
  let best = Math.max(...roles.map((r) => c.level?.[r] ?? subject.level[r]));
  if (dsType && roles.includes('ds') && c.types?.includes(dsType as never)) best = Math.min(4, best + 1);
  return best as Level;
}

/** With several roles chosen, the deepest requirement applies. */
export function depthFor(c: C, roles: Role[]): Depth {
  if (typeof c.depth === 'string') return c.depth;
  const d = roles.map((r) => (c.depth as Partial<Record<Role, Depth>>)[r]).filter(Boolean) as Depth[];
  const all = d.length ? d : (Object.values(c.depth) as Depth[]);
  return RANK[Math.max(...all.map((x) => RANK.indexOf(x)))];
}
