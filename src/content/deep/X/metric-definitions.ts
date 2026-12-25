import { d, r } from '../../schema';
export default d({
  teach: "When two teams report different numbers for \"the same\" metric, the fault is usually the definition, not the arithmetic.\n\n### A complete definition\n- **What is counted**: the event and the rule that qualifies it.\n- **Unit**: users, accounts, orders.\n- **Numerator and denominator** for a rate.\n- **Time window** and time zone, and which date: ordered, paid or delivered.\n- **Exclusions**: tests, staff, bots, refunds, cancellations.\n- **Source table** and refresh time.\n- **Owner** who decides changes.\n\n### Words that hide choices\n\"Active user\" may mean opened the app or did something of value. \"Revenue\" may be gross, net of discounts, net of refunds, with or without tax. \"Churn\" needs a period and a rule for people who return.\n\nAdd one borderline example and say how it is counted, such as an order refunded after the month closed.\n\n### One place\nWrite the logic once, in a model or metrics layer, and let every report read it. A formula copied into five dashboards drifts into five metrics.\n\n### Ratios and totals\nDefine how a ratio rolls up: total numerator over total denominator, not an average of daily rates. Distinct counts do not add: monthly active users is not the sum of daily ones.\n\n### Changing a definition\nIt creates a step that looks like a business change. Announce it, give it a version, restate history if you can, and mark the date on charts if you cannot.\n\n### Common mistakes\nUndocumented filters inside a dashboard, mixing order date with payment date, and a late-arriving refund that changes last month's figure without anyone being told.",
  example: { kind: "sql", setup: r`CREATE TABLE orders(id int, user_id int, ordered date, amount numeric, refunded numeric, is_test boolean); INSERT INTO orders VALUES (1,1,'2026-03-30',500,0,false),(2,2,'2026-03-31',800,800,false),(3,3,'2026-03-31',100,0,true),(4,1,'2026-04-01',300,0,false);`,
      code: r`SELECT sum(amount)                                   AS all_rows,
       sum(amount) FILTER (WHERE NOT is_test)        AS gross,
       sum(amount - refunded) FILTER (WHERE NOT is_test) AS net,
       count(DISTINCT user_id) FILTER (WHERE NOT is_test) AS buyers
FROM orders
WHERE ordered >= '2026-03-01' AND ordered < '2026-04-01';`,
      output: "all_rows | gross | net | buyers\n1400 | 1300 | 500 | 2",
      steps: ["The same table gives three different \"March revenue\" figures.", "All rows includes a test order.", "Gross removes it; net also removes the refund.", "Which one is right depends on the written definition, not on the SQL."] },
  practice: [
    { kind: "choice", prompt: "Daily active users are 100, 120 and 110 over three days. What can you say about active users over the three days?",
      options: ["At least 120 and at most 330; summing would count repeat users several times", "Exactly 330, because the three daily counts can simply be added together", "Exactly 110", "Exactly 120"],
      answer: [0], why: "Distinct counts do not add across time." },
    { kind: "sql", prompt: "Definition: **paying users** = distinct users with a non-test order in March whose amount minus refunded is above zero. Return `paying_users`.", setup: r`CREATE TABLE orders(id int, user_id int, ordered date, amount numeric, refunded numeric, is_test boolean); INSERT INTO orders VALUES (1,1,'2026-03-02',500,0,false),(2,1,'2026-03-03',100,0,false),(3,2,'2026-03-31',800,800,false),(4,3,'2026-03-31',100,0,true),(5,4,'2026-04-01',90,0,false),(6,5,'2026-03-15',90,10,false);`,
      starter: r`SELECT count(*) AS paying_users FROM orders`,
      solution: r`SELECT count(DISTINCT user_id) AS paying_users FROM orders WHERE ordered >= '2026-03-01' AND ordered < '2026-04-01' AND NOT is_test AND amount - refunded > 0` },
    { kind: "sql", prompt: "This monthly conversion averages daily rates. Return `rate` as total orders divided by total visitors, rounded to 3 decimals.", setup: r`CREATE TABLE daily(day date, visitors int, orders int); INSERT INTO daily VALUES ('2026-03-01',10,5),('2026-03-02',990,99);`, bug: true,
      starter: r`SELECT round(avg(orders::numeric / visitors), 3) AS rate FROM daily`,
      solution: r`SELECT round(sum(orders)::numeric / sum(visitors), 3) AS rate FROM daily` },
  ],
  held: { kind: "choice", prompt: "Churn jumped in July, the month the definition changed from 90 to 60 days without activity. What should you do first?",
      options: ["Recompute earlier months with the new rule and compare like with like", "Report the jump now, and add a footnote that the definition changed partway through July", "Switch the whole dashboard back to 90 days until the team has agreed on the new rule", "Exclude July from the trend, and compare August directly with June once it is complete"],
      answer: [0], why: "A definition change produces a step that says nothing about customers." },
  interview: [
    { q: "Marketing and product report different conversion rates. What do you do?",
      weak: "Pick the higher one.",
      strong: "Put both definitions side by side: numerator, denominator, window, time zone, exclusions and source. Reproduce each from the same data to explain the gap, then agree one definition per question, name it clearly and give it an owner.",
      points: ["compare definitions", "reproduce both", "agree and own"],
      followups: [["Both definitions are reasonable.", "Keep both with different names, and say which decision each serves."], ["How do you stop it happening again?", "Define metrics once in a shared layer and have dashboards read it."], ["A leader wants the old number back.", "Show both for a period with the reason for the change, and let the owner decide."]] },
    { q: "Define monthly active users.",
      weak: "Users who used the app in a month.",
      strong: "Distinct signed-in users with at least one qualifying action, which I would name, in a calendar month in a stated time zone, excluding staff, tests and bots. I would note that a login alone may not count.",
      points: ["qualifying action", "window and exclusions"] },
  ],
  checked: {"source": "dbt documentation: About MetricFlow and metrics", "url": "https://docs.getdbt.com/docs/build/metrics-overview", "date": "24 December 2026"},
});
