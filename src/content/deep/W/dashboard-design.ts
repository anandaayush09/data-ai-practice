import { d, r } from '../../schema';
export default d({
  teach: "A dashboard is for watching something and deciding what to do. Design starts with the decision, not with the charts.\n\n### Ask before building\nWho looks at it, how often, and what will they do differently? Which three to five numbers matter? Compared with what: target, last period, last year? How fresh must it be? What does each metric mean exactly?\n\n### Layout\nPut the most important figures at the top left. Give each a comparison, not a lone number. Then the trend, then the breakdown that explains it, then the detail on another page. One screen, no scrolling, is a good aim.\n\n### Charts\n- Trend over time: a line.\n- Comparing categories: a sorted bar.\n- Part of a whole with few parts: a stacked bar.\n- Exact values: a table.\n\nStart bar axes at zero. Avoid dual axes, gauges and 3D. Use colour for meaning, and the same colour for the same thing everywhere.\n\n### Trust\nShow when the data was last refreshed, the definitions, and filters in force. Reconcile the headline with the source before release.\n\n### Performance\nFewer visuals, a clean model and measures instead of heavy columns keep it quick. A slow dashboard is not used.\n\n### After release\nWatch whether it is opened and which parts are used. Remove what nobody reads.\n\nSketch it on paper first and ask the person to talk through how they would use it on a real day. Changes cost minutes at that stage and hours later.\n\n### Common mistakes\n- Showing everything the data contains.\n- No target, so no one knows if a number is good.\n- Slicers that change the meaning of titles without saying so.\n- Colour as the only signal of good or bad.",
  example: { kind: "text",
      code: "Request: \"I want a dashboard for sales.\" After three questions: weekly review by a regional manager, who decides where to send field staff.",
      output: "Top: sales, % of target, change on last year. Middle: weekly trend; stores sorted by gap to target. Page 2: product detail. Shows refresh time and definitions.",
      steps: ["The decision is where to send people, so stores are ranked by their gap.", "Each headline has a comparison.", "Detail that does not drive the decision moves to a second page.", "Freshness and definitions are visible."] },
  practice: [
    { kind: "choice", prompt: "Which chart best shows monthly revenue over two years?",
      options: ["A line chart, one line for each year", "A pie chart with one slice per month", "A gauge showing the latest month only", "A 3D column chart with a rotated view"],
      answer: [0], why: "Lines show trend, and two lines compare the years." },
    { kind: "sql", prompt: "A card needs a comparison. Return `sales, target, pct_of_target` (rounded to a whole number) for the latest month.", setup: r`CREATE TABLE m (month int, sales int, target int);
INSERT INTO m VALUES (1,800,1000),(2,1100,1000),(3,900,1200);`,
      starter: r`SELECT sales FROM m`,
      solution: r`SELECT sales, target, round(100.0 * sales / target) AS pct_of_target FROM m ORDER BY month DESC LIMIT 1` },
    { kind: "case", prompt: "A manager says the new dashboard is “not useful”, though every number on it is correct.", steps: [{"ask": "What do you ask?", "model": "What they were trying to decide when they last opened it, what they did instead, and which number they trust or look up elsewhere."}, {"ask": "What is likely wrong?", "model": "It shows what the data has rather than what the decision needs: no comparison, no ranking of where to act, too much detail."}, {"ask": "What do you change first?", "model": "Put the decision’s two or three figures with comparisons at the top, rank the exceptions, move the rest off the page, then watch them use it."}] },
  ],
  held: { kind: "choice", prompt: "A weekly dashboard for store managers has 22 visuals and nobody opens it. What is the best first step?",
      options: ["Ask what decision they make each week and keep only what serves it", "Add a filter pane so each manager can build the view they would like", "Change the colours and the layout so the page looks more appealing", "Send it by email every morning so that it cannot easily be missed"],
      answer: [0], why: "Usefulness comes from the decision, not from decoration or delivery." },
  interview: [
    { q: "How do you design a dashboard for a new stakeholder?",
      weak: "I ask what charts they like.",
      strong: "I find the decisions, the few measures behind them with definitions and comparisons, sketch on paper, confirm, build on a reconciled model, then check how it is used and trim.",
      points: ["decision first", "definitions and comparisons", "iterate on use"],
      followups: [["They ask for twenty metrics.", "Ask which would change an action; put those on top and the rest on a detail page."], ["Two teams define revenue differently.", "Agree and document one for this page, or show both with clear names."], ["How do you know it succeeded?", "It is opened before the decision and the follow-up questions get fewer."]] },
    { q: "Dashboard or one-off analysis?",
      weak: "Always a dashboard.",
      strong: "A dashboard for a repeated decision on changing data; a short analysis for a single why question.",
      points: ["repeated versus once", "maintenance cost"] },
  ],
  checked: {"source": "Microsoft Learn: Power BI dashboard design tips", "url": "https://learn.microsoft.com/en-us/power-bi/create-reports/service-dashboards-design-tips", "date": "24 December 2026"},
});
