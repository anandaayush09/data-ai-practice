import { d, r } from '../../schema';
export default d({
  teach: "Segmentation splits customers into groups that you will treat differently. If all groups get the same action, the split was not needed.\n\n### Start from the decision\n\"Whom should the retention budget go to?\" suggests segments by value and risk. \"What should the home page show?\" suggests behaviour and interest.\n\n### Good segments\nFew enough to remember, mutually exclusive and covering everyone, large enough to matter, stable enough to act on, different in the outcome you care about, and identifiable from data you have at the moment of action.\n\n### Simple methods first\nRules often win. **RFM** scores recency, frequency and monetary value and is easy to explain. Value bands, lifecycle stage and channel are other starting points.\n\n### Clustering\nAlgorithms such as k-means group similar rows. You must scale the variables, choose the number of groups, give each a meaning in plain words and check that rerunning on new data gives similar groups. Clusters are a description, not proof that the groups respond differently.\n\nAgree the definitions with the people who will use them, write them down and compute them in one place, so that every report puts a customer in the same segment.\n\n### Report them\nFor each segment: size, share of value, what makes it distinct, and the action. A table is usually enough.\n\n### Check they are useful\nTest the action in each segment with a holdout. A segment that looks valuable may buy anyway without your help.\n\n### Common mistakes\nDemographics chosen because they are available, twenty segments nobody uses, overlapping definitions, and segments built with information you only have afterwards.",
  example: { kind: "sql", setup: r`CREATE TABLE o(cust int, at date, amount int); INSERT INTO o VALUES (1,'2026-03-20',500),(1,'2026-03-01',700),(1,'2026-02-10',400),(2,'2025-11-05',3000),(3,'2026-03-25',100),(4,'2025-10-01',80);`,
      code: r`WITH c AS (
  SELECT cust, DATE '2026-03-31' - max(at) AS recency_days,
         count(*) AS frequency, sum(amount) AS monetary
  FROM o GROUP BY cust)
SELECT cust, recency_days, frequency, monetary,
       CASE WHEN recency_days <= 30 AND frequency >= 2 THEN 'loyal'
            WHEN recency_days <= 30 THEN 'new or occasional'
            WHEN monetary >= 1000 THEN 'lapsed high value'
            ELSE 'lapsed low value' END AS segment
FROM c ORDER BY cust;`,
      output: "cust | recency_days | frequency | monetary | segment\n1 | 11 | 3 | 1600 | loyal\n2 | 146 | 1 | 3000 | lapsed high value\n3 | 6 | 1 | 100 | new or occasional\n4 | 181 | 1 | 80 | lapsed low value",
      steps: ["The inner query computes recency, frequency and value for each customer.", "Rules are applied top to bottom, so each customer lands in exactly one segment.", "Customer 2 spent the most and has not returned: a win-back target.", "Each label suggests a different action."] },
  practice: [
    { kind: "choice", prompt: "Which segmentation is most useful for a win-back campaign?",
      options: ["By past value and time since last order", "By first letter of the name", "By browser only", "One single segment that contains every customer"],
      answer: [0], why: "It points at who is worth contacting and when." },
    { kind: "python", prompt: "Write `rfm_segment(recency, frequency, monetary)` with the rules: recency at most 30 and frequency at least 2 is \"loyal\"; else recency at most 30 is \"recent\"; else monetary at least 1000 is \"win back\"; else \"low\".",
      starter: r`def rfm_segment(recency, frequency, monetary):
    return 'low'`,
      solution: r`def rfm_segment(recency, frequency, monetary):
    if recency <= 30 and frequency >= 2:
        return 'loyal'
    if recency <= 30:
        return 'recent'
    return 'win back' if monetary >= 1000 else 'low'`,
      tests: r`assert rfm_segment(5, 3, 100) == 'loyal'
assert rfm_segment(30, 1, 5000) == 'recent'
assert rfm_segment(31, 9, 1000) == 'win back'
assert rfm_segment(90, 1, 999) == 'low'` },
    { kind: "sql", prompt: "Return `segment, customers, revenue`: \"high\" for customers with total paid 1000 or more, else \"low\". The query labels each order instead of each customer. Fix it and order by segment.", setup: r`CREATE TABLE o(cust int, amount int); INSERT INTO o VALUES (1,600),(1,600),(2,300),(3,1500),(4,900),(4,50);`, ordered: true, bug: true,
      starter: r`SELECT CASE WHEN amount >= 1000 THEN 'high' ELSE 'low' END AS segment, count(DISTINCT cust) AS customers, sum(amount) AS revenue FROM o GROUP BY 1 ORDER BY 1`,
      solution: r`WITH c AS (SELECT cust, sum(amount) AS total FROM o GROUP BY cust) SELECT CASE WHEN total >= 1000 THEN 'high' ELSE 'low' END AS segment, count(*) AS customers, sum(total) AS revenue FROM c GROUP BY 1 ORDER BY 1` },
  ],
  held: { kind: "choice", prompt: "A clustering on income and age gives five groups. Before using them for marketing you must:",
      options: ["Show each has a distinct response or need, with a test", "Check that the five groups are of roughly equal size", "Raise the number of clusters until inertia stops falling", "Give each group a memorable name that marketing will use"],
      answer: [0], why: "Similarity on inputs does not imply different behaviour towards your action." },
  interview: [
    { q: "How would you segment our customers?",
      weak: "Run k-means on all the columns.",
      strong: "I ask what decision the segments serve. Then I start with simple rules such as recency, frequency and value, check each group is sizeable and behaves differently, attach an action and test it. I use clustering when rules miss structure.",
      points: ["decision first", "simple rules", "test the action"],
      followups: [["How do you pick the number of clusters?", "By stability and whether each group can be described and acted on, helped by measures such as the silhouette."], ["Why scale variables?", "k-means uses distance, so the variable with the largest range would dominate."], ["Customers move between segments. A problem?", "It is expected; I track the flows and refresh on a schedule."]] },
    { q: "What is RFM?",
      weak: "A marketing tool.",
      strong: "Recency, frequency and monetary value: how lately, how often and how much a customer has bought. It is a quick, explainable way to rank and group customers.",
      points: ["three measures", "explainable"] },
  ],
  checked: {"source": "Practical Statistics for Data Scientists (2nd ed.), chapter 7, clustering", "date": "24 December 2026"},
});
