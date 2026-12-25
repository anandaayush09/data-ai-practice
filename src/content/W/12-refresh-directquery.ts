import { c } from '../schema';
export default c({
  title: "Refresh and DirectQuery",
  depth: "conceptual",
  understand: {
    what: "Import copies data into the model and refreshes on a schedule. DirectQuery leaves it at the source and queries on each click. Direct Lake reads Fabric storage directly.",
    why: "It decides how fresh, how fast and how large a report can be.",
    when: "Import by default. DirectQuery when data must be current or cannot be copied.",
    how: "Schedule refresh in the service, through a gateway for on-premises sources; use incremental refresh so only recent partitions reload.",
    alternatives: "A composite model: import the history and dimensions, query the newest facts.",
    misleads: "A dashboard looks current while yesterday's refresh failed. Show the data's own latest date and alert on failure. DirectQuery can be slow and puts load on the source.",
  },
  practice: [
    { kind: "choice", prompt: "Daily reporting over 2 million rows, updated each night. Which mode fits?", options: ["Import with a scheduled refresh", "DirectQuery", "A screenshot of the report emailed each morning"], answer: [0], why: "Nightly data does not need live queries, and import is much faster to use." },
  ],
  interview: [{ q: "Import or DirectQuery?", weak: "DirectQuery, because live data is always better.",
    strong: "Import unless there is a reason not to: it is fast and supports everything. DirectQuery when the data must be near real time, is too large to copy, or must stay at the source, accepting slower visuals and load on that database.",
    points: ["speed against freshness", "data size and rules", "source load"] }],
  apply: [["Manufacturing", "Near-live line status."], ["Banking", "Data that may not leave its database."], ["E-commerce", "Nightly sales summaries."]],
  cards: [["What refreshes only recent data?", "Incremental refresh."], ["What does a gateway do?", "Lets the service reach on-premises sources."]],
  more: "Microsoft Learn: Semantic model modes in the Power BI service.",
});
