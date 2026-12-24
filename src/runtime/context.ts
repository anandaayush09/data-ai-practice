// Filter context, the Power BI idea, in plain code: which rows does a measure add up?
export interface Measure {
  name: string;
  dax: string;
  /** columns whose slicer this measure removes, like ALL() */
  clears?: string[];
  /** values this measure forces, like CALCULATE with a filter */
  force?: Record<string, string>;
  /** show as a percentage of the total with the cleared columns removed */
  share?: boolean;
}
export type Filters = Record<string, string>;

export function filtersFor(filters: Filters, m: Measure): Filters {
  const out: Filters = {};
  for (const [k, v] of Object.entries(filters)) if (v && !(!m.share && m.clears?.includes(k))) out[k] = v;
  return { ...out, ...m.force };
}

const totalFilters = (filters: Filters, m: Measure): Filters =>
  Object.fromEntries(Object.entries(filters).filter(([k, v]) => v && !m.clears?.includes(k)));

const passes = (columns: string[], row: string[], f: Filters) => Object.entries(f).every(([k, v]) => row[columns.indexOf(k)] === v);

/** The last column holds the number being added up. */
export function evaluate(columns: string[], rows: string[][], filters: Filters, m: Measure) {
  const sum = (f: Filters) => rows.reduce((n, r) => (passes(columns, r, f) ? n + Number(r[r.length - 1]) : n), 0);
  const applied = filtersFor(filters, m);
  const included = rows.map((r) => passes(columns, r, applied));
  if (!m.share) return { value: sum(applied), included };
  const whole = sum(totalFilters(filters, m));
  return { value: whole ? Math.round((sum(applied) / whole) * 1000) / 10 : 0, included };
}

const where = (f: Filters) => Object.entries(f).map(([k, v]) => `${k} = '${v.replace(/'/g, "''")}'`).join(' AND ') || 'TRUE';

export function sqlFor(columns: string[], filters: Filters, m: Measure, table = 'sales') {
  const amount = columns[columns.length - 1];
  const applied = where(filtersFor(filters, m));
  if (!m.share) return `SELECT COALESCE(SUM(${amount}), 0) AS value\nFROM ${table}\nWHERE ${applied};`;
  return `SELECT ROUND(100.0 * COALESCE(SUM(${amount}) FILTER (WHERE ${applied}), 0)\n       / NULLIF(SUM(${amount}), 0), 1) AS value\nFROM ${table}\nWHERE ${where(totalFilters(filters, m))};`;
}
