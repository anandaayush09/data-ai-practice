import { c } from '../schema';
export default c({
  title: "Orchestration",
  depth: "awareness",
  understand: {
    what: "Tools such as Airflow, Prefect or Dagster that run pipeline steps in order, on a schedule, with retries and history.",
  },
  interview: [{ q: "What does an orchestrator add over cron?", weak: "Nothing important.",
    strong: "Dependencies between steps, retries, backfills, alerting and a record of each run.",
    points: ["dependencies", "retries and backfill"] }],
  cards: [["What is a DAG here?", "Steps with one-way dependencies and no loops."]],
  more: "Apache Airflow documentation: core concepts.",
});
