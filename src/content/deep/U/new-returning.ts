import { d, r } from '../../schema';
export default d({
  teach: "Total revenue can grow while the business weakens. Splitting it into new and returning customers shows which.\n\n### Definitions\nA customer is **new** in the period of their first qualifying purchase and **returning** in any later period. Decide the period first: by month, someone who buys twice in their first month is new for that month.\n\nDecide what counts: paid and not refunded, and how to treat guest checkouts and merged accounts. Without one identity per person, returning customers look new.\n\n### Accounting for change\nThis month's buyers = new + **retained** (bought last month too) + **reactivated** (bought earlier but not last month). Those who bought last month and not this one are the **lapsed**. These four show where growth really comes from.\n\n### Cohorts\nGroup customers by the month of first purchase and follow each group. The share still buying in month 1, 2 and 3 shows whether newer cohorts are better or worse than older ones. A flat total with falling cohort retention means acquisition is hiding a leak.\n\n### Money\nCompare revenue per new and per returning customer with the cost to acquire one. Discounts used to win new customers can bring people who never return at full price.\n\nReport both the counts and the shares. A share can rise only because the other group shrank.\n\n### Partial periods\nThe newest cohort has had less time to come back. Compare cohorts at the same age.\n\n### Common mistakes\nCalling someone new because the history table starts recently, counting orders where customers are meant, and ignoring refunds on first orders.",
  example: { kind: "sql", setup: r`CREATE TABLE o(cust int, month int); INSERT INTO o VALUES (1,1),(2,1),(3,1),(1,2),(4,2),(2,3),(1,3),(5,3),(6,3);`,
      code: r`WITH f AS (SELECT cust, min(month) AS first FROM o GROUP BY cust),
m AS (SELECT DISTINCT cust, month FROM o)
SELECT m.month,
       count(*) FILTER (WHERE m.month = f.first) AS new,
       count(*) FILTER (WHERE m.month > f.first AND p.cust IS NOT NULL) AS retained,
       count(*) FILTER (WHERE m.month > f.first AND p.cust IS NULL) AS reactivated
FROM m JOIN f USING (cust)
LEFT JOIN m p ON p.cust = m.cust AND p.month = m.month - 1
GROUP BY m.month ORDER BY m.month;`,
      output: "month | new | retained | reactivated\n1 | 3 | 0 | 0\n2 | 1 | 1 | 0\n3 | 2 | 1 | 1",
      steps: ["`f` finds each customer first month.", "The self join asks whether they also bought in the month before.", "In month 3, customer 1 is retained, customer 2 is reactivated and two are new.", "Total buyers grew in month 3 mainly through new customers."] },
  practice: [
    { kind: "choice", prompt: "A customer first bought in January and again in March. In March, by month, they are:",
      options: ["Returning, reactivated", "New", "Retained from February", "Lapsed"],
      answer: [0], why: "They bought before, but not in the previous month." },
    { kind: "sql", prompt: "Return `kind, orders` using paid orders only, where `new` is a customer's first paid order and `returning` any later one, ordered by kind.", setup: r`CREATE TABLE o(id int, cust int, at date, status text); INSERT INTO o VALUES (1,1,'2026-01-01','cancelled'),(2,1,'2026-01-05','paid'),(3,1,'2026-02-01','paid'),(4,2,'2026-02-02','paid'),(5,3,'2026-02-03','cancelled');`, ordered: true,
      starter: r`SELECT status AS kind, count(*) AS orders FROM o GROUP BY status ORDER BY 1`,
      solution: r`SELECT CASE WHEN n = 1 THEN 'new' ELSE 'returning' END AS kind, count(*) AS orders
FROM (SELECT row_number() OVER (PARTITION BY cust ORDER BY at, id) AS n FROM o WHERE status = 'paid') x
GROUP BY 1 ORDER BY 1` },
    { kind: "sql", prompt: "Return each `cohort` (first month) with the number who bought again the following month as `m1`, ordered. The query counts anyone who bought again at any time.", setup: r`CREATE TABLE o(cust int, month int); INSERT INTO o VALUES (1,1),(1,2),(2,1),(2,4),(3,1),(4,2),(4,3),(5,2);`, ordered: true, bug: true,
      starter: r`WITH f AS (SELECT cust, min(month) AS cohort FROM o GROUP BY cust) SELECT cohort, count(DISTINCT o.cust) AS m1 FROM f JOIN o ON o.cust = f.cust AND o.month > f.cohort GROUP BY cohort ORDER BY cohort`,
      solution: r`WITH f AS (SELECT cust, min(month) AS cohort FROM o GROUP BY cust) SELECT cohort, count(DISTINCT o.cust) AS m1 FROM f LEFT JOIN o ON o.cust = f.cust AND o.month = f.cohort + 1 GROUP BY cohort ORDER BY cohort` },
  ],
  held: { kind: "python", prompt: "Write `classify(history, month)`: `history` is a set of months a customer bought in. Return \"new\", \"retained\", \"reactivated\", \"lapsed\" or `None` for that month.",
      starter: r`def classify(history, month):
    return 'new'`,
      solution: r`def classify(history, month):
    if month in history:
        if month == min(history):
            return 'new'
        return 'retained' if month - 1 in history else 'reactivated'
    return 'lapsed' if month - 1 in history else None`,
      tests: r`h = {2, 3, 6}
assert [classify(h, m) for m in (1, 2, 3, 4, 5, 6)] == [None, 'new', 'retained', 'lapsed', None, 'reactivated']` },
  interview: [
    { q: "Revenue grew 20%. How do you tell whether the business is healthier?",
      weak: "Growth is good.",
      strong: "Split growth into new and returning customers, and into customers, frequency and order value. Check cohort retention at the same age and the cost of acquisition. Growth bought with discounts to one-time buyers is weaker than repeat purchase.",
      points: ["source of growth", "cohort retention", "cost"],
      followups: [["New customers doubled but repeat rate fell.", "Check which channel and offer brought them and follow that cohort separately."], ["How long do you wait to judge a cohort?", "As long as a normal repurchase cycle; before that, use an early signal and say so."], ["How would you estimate lifetime value?", "Margin per period times expected periods from retention curves, with the range stated."]] },
    { q: "Why can a young cohort look worse than an old one?",
      weak: "New customers are worse.",
      strong: "It has had less time to return. Compare each cohort at the same number of months since first purchase.",
      points: ["time at risk", "same age"] },
  ],
  checked: {"source": "Google Analytics Help: Cohort exploration", "url": "https://support.google.com/analytics/answer/9670133", "date": "24 December 2026"},
});
