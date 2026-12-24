import type { Concept } from './schema';
import { SUBJECTS } from './subjects';

export interface Entry extends Concept { id: string; subject: string; order: number }

const files = import.meta.glob<{ default: Concept }>('./[A-Z]/*.ts', { eager: true });
const rank = new Map(SUBJECTS.map((s, i) => [s.id, i]));

export const CONCEPTS: Entry[] = Object.entries(files)
  .map(([path, mod]) => {
    const [, subject, num, slug] = /^\.\/([A-Z])\/(\d+)-(.+)\.ts$/.exec(path)!;
    return { ...mod.default, id: `${subject}-${slug}`, subject, order: Number(num) };
  })
  .sort((a, b) => rank.get(a.subject)! - rank.get(b.subject)! || a.order - b.order);

export const conceptById = new Map(CONCEPTS.map((x) => [x.id, x]));
