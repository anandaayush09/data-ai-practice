// The longer parts of lessons, one chunk per subject, so the app starts fast. The service worker saves them all.
import { useEffect, useState } from 'react';
import type { Deep } from './schema';

const subjects = import.meta.glob<Record<string, Deep>>('./deep-subjects/*.ts', { import: 'default' });

/** The deep lessons of one subject, keyed by the path of the lesson file. */
export async function loadDeep(subject: string): Promise<Map<string, Deep>> {
  const load = subjects[`./deep-subjects/${subject}.ts`];
  if (!load) return new Map();
  return new Map(Object.entries(await load()).map(([path, deep]) => [`${subject}-${path.slice(path.lastIndexOf('/') + 1, -3)}`, deep]));
}

/** `undefined` while loading, `null` when the lesson has no longer part. */
export function useDeep(id: string): Deep | null | undefined {
  const [found, setFound] = useState<{ id: string; deep: Deep | null }>();
  useEffect(() => {
    let live = true;
    loadDeep(id.split('-')[0]).then((all) => { if (live) setFound({ id, deep: all.get(id) ?? null }); }, () => { if (live) setFound({ id, deep: null }); });
    return () => { live = false; };
  }, [id]);
  return found?.id === id ? found.deep : undefined;
}
