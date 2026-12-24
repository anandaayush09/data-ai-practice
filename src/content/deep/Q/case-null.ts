import { d, r } from '../../schema';
import { SHOP, STAFF } from '../../data';
export default d({
  teach: "`CASE` is SQL's if-then-else. It checks conditions in order and returns the value for the first one that is true, or the `ELSE` value, or `NULL` when there is no `ELSE`.\n\n### Where it helps\nUse it to bucket values (small, medium, large), to translate codes into labels, to count conditionally, and to control sort order. Because the first true branch wins, order the conditions from most specific to least.\n\n### Three-valued logic\nA comparison can be true, false or unknown. Anything compared with `NULL` is unknown, and `WHERE` keeps only true. That is why `x = 5 OR x <> 5` misses the rows where `x` is `NULL`.\n\n`NOT unknown` is still unknown. This produces the famous `NOT IN` trap: if the list contains a `NULL`, the database cannot prove your value differs from the unknown one, so no row passes.\n\n### Tools for NULL\n- `COALESCE(a, b, c)` returns the first value that is not `NULL`.\n- `NULLIF(a, b)` returns `NULL` when the two are equal. `x / NULLIF(y, 0)` avoids division by zero.\n- `a IS DISTINCT FROM b` compares values while treating `NULL` as a normal value, which is what you want when detecting changes.\n\n### NULL in aggregates and sorting\nAggregates skip `NULL`, so `AVG(discount)` averages only rows that have a discount. If missing means zero, say so with `COALESCE` first. In PostgreSQL, `NULL` sorts last in ascending order and first in descending order; add `NULLS LAST` to control it.\n\n### A judgement call\nReplacing `NULL` with zero is a claim about the world. Missing revenue may be zero, or may be a feed that failed. Count the `NULL` rows and ask before you fill them.",
  example: { kind: "sql", setup: STAFF,
      code: r`SELECT name,
       CASE WHEN salary >= 200 THEN 'high'
            WHEN salary >= 150 THEN 'middle'
            ELSE 'entry' END AS band,
       COALESCE(dept_id::text, 'none') AS dept,
       NULLIF(salary, 180) AS not_180
FROM employees
WHERE name IN ('Meera', 'Sana', 'Vik', 'Zara')
ORDER BY salary DESC;`,
      output: "name | band | dept | not_180\nMeera | high | 2 | 320\nSana | middle | 1 | NULL\nVik | middle | 2 | 150\nZara | entry | none | 130",
      steps: ["`CASE` stops at the first true condition, so 320 is `high` and never reaches the second test.", "Zara has no department, so `COALESCE` shows `none` instead of `NULL`.", "`NULLIF(salary, 180)` blanks only Sana, whose salary equals 180."] },
  practice: [
    { kind: "sql", prompt: "Show each order `id` with `size`: `big` for 1000 or more, otherwise `small`.", setup: SHOP,
      starter: r`SELECT id FROM orders`,
      solution: r`SELECT id, CASE WHEN amount >= 1000 THEN 'big' ELSE 'small' END AS size FROM orders` },
    { kind: "sql", prompt: "Show each customer `name` with `source`: the referrer's name, or `direct` when there is none.", setup: SHOP,
      starter: r`SELECT c.name, r.name AS source
FROM customers c LEFT JOIN customers r ON r.id = c.referrer_id`,
      solution: r`SELECT c.name, COALESCE(r.name, 'direct') AS source
FROM customers c LEFT JOIN customers r ON r.id = c.referrer_id` },
    { kind: "sql", prompt: "This should return each department `name` with `per_person`, total salary divided by headcount. It stops with a division by zero because one department is empty. Make that row show NULL.", setup: STAFF, bug: true, hint: "What is `COUNT(e.id)` for Legal?",
      starter: r`SELECT d.name, COALESCE(SUM(e.salary), 0) / COUNT(e.id) AS per_person
FROM departments d LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.name`,
      solution: r`SELECT d.name, SUM(e.salary) / NULLIF(COUNT(e.id), 0) AS per_person
FROM departments d LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.name` },
  ],
  held: { kind: "choice", prompt: "A column `region` holds `North`, `South` and `NULL`. How many of those three rows does `WHERE region <> 'North'` return?",
      options: ["1", "2", "3", "0"],
      answer: [0], why: "Only South. The comparison with NULL is unknown, and WHERE keeps only true." },
  interview: [
    { q: "What does NULL mean, and why does it surprise people?",
      weak: "It is an empty value, like zero.",
      strong: "It means unknown. Comparisons with it are unknown, so rows vanish from filters and joins; aggregates skip it; NOT IN over a list containing it returns nothing.",
      points: ["unknown, not zero", "a concrete consequence"],
      followups: [["How do you test for it?", "IS NULL or IS NOT NULL, never equals."], ["Would you replace NULLs with zero?", "Only if I know zero is what they mean; otherwise I report the gap."]] },
    { q: "How do you avoid a divide-by-zero in a ratio?",
      weak: "Add 1 to the denominator.",
      strong: "Divide by NULLIF(denominator, 0), which gives NULL for an empty group, then decide how to show it. Adding 1 changes every ratio.",
      points: ["NULLIF", "do not distort the value"] },
  ],
  checked: {"source": "PostgreSQL documentation: conditional expressions and comparison", "url": "https://www.postgresql.org/docs/current/functions-conditional.html", "date": "24 December 2026"},
});
