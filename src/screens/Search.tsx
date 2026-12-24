import { useEffect, useMemo, useState } from 'react';
import { loadDeep } from '../content/deep';
import { SUBJECTS } from '../content/subjects';
import { useStore } from '../progress';
import { buildIndex, items, search } from '../search';

let last = ''; // kept while the app is open, so Back returns to the same results

/** The search box. Shows `children` until something is typed. */
export function Search({ children }: { children: React.ReactNode }) {
  const { own } = useStore();
  const [query, setQuery] = useState(last);
  const [extra, setExtra] = useState<Map<string, string>>(new Map());
  const typing = !!query.trim();

  useEffect(() => {
    if (!typing || extra.size) return;
    let live = true;
    Promise.all(SUBJECTS.map((s) => loadDeep(s.id))).then((maps) => {
      if (live) setExtra(new Map(maps.flatMap((m) => [...m].map(([id, d]) => [id, d.teach] as [string, string]))));
    });
    return () => { live = false; };
  }, [typing, extra.size]);

  const index = useMemo(() => (typing ? buildIndex(items(own, extra)) : null), [typing, own, extra]);
  const results = index ? search(index, query) : [];

  return (
    <>
      <input type="search" className="find" aria-label="Search lessons, tool guides, projects and your concepts" placeholder="Search lessons, guides, projects"
        value={query} onChange={(e) => { last = e.target.value; setQuery(e.target.value); }} />
      {!typing ? children : (
        <>
          <p className="muted num" role="status">{results.length ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Nothing matches. Try a shorter or different word.'}</p>
          <ul className="list">
            {results.map((r) => <li key={r.href}><a href={r.href}><span>{r.title}</span><span className="muted">{r.kind}</span></a></li>)}
          </ul>
        </>
      )}
    </>
  );
}
