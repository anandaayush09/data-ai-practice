import type { Role } from './schema';

export interface Project { id: string; role: Role; title: string; goal: string; data?: [string, string]; steps: string[]; done: string[]; why: string[] }

export const PROJECTS: Project[] = [
  { id: 'da-diagnosis', role: 'da', title: 'Business diagnosis', goal: 'Explain why a key metric moved, using SQL, and recommend what to do.',
    data: ['Olist e-commerce dataset (Kaggle)', 'https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce'],
    steps: ['Pick one metric and write its exact definition', 'Check row counts, date range and duplicates before analysing', 'Compare periods, then split by region, product and new or returning customers', 'Confirm the headline number a second way', 'Write a one-page memo: what happened, why, what to do, what you cannot prove'],
    done: ['Queries run from a clean database', 'The headline number matches two ways', 'The memo names one decision'],
    why: ['Why this metric definition?', 'How do you know it is not a data problem?', 'What would change your recommendation?'] },
  { id: 'da-dashboard', role: 'da', title: 'Executive dashboard', goal: 'A Power BI report with a star schema, DAX measures and row-level security.',
    data: ['Microsoft sample datasets', 'https://learn.microsoft.com/power-bi/create-reports/sample-datasets'],
    steps: ['Write the three questions the dashboard must answer', 'Model facts and dimensions and state the grain of each', 'Write measures for totals, year-to-date and year-on-year', 'Add row-level security for one region role and test it', 'Check totals against a SQL or Excel calculation'],
    done: ['One page answers the three questions', 'Totals reconcile with the source', 'The security role shows only its own rows'],
    why: ['Why a star schema?', 'Why a measure and not a calculated column?', 'Import or DirectQuery, and why?'] },
  { id: 'da-funnel', role: 'da', title: 'Funnel and A/B study', goal: 'Measure a funnel and retention, then read an experiment correctly.',
    data: ['Hillstrom email experiment', 'https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html'],
    steps: ['Define each funnel step and the unit you count', 'Build cohorts and retention in SQL', 'State the primary and guardrail metrics before looking', 'Test the difference and report an interval', 'Check for sample ratio mismatch and say what you would ship'],
    done: ['Funnel counts never increase from one step to the next', 'The result has an interval, not only a p-value', 'The decision is one sentence'],
    why: ['Why this primary metric?', 'What if you had stopped after two days?'] },
  { id: 'da-report', role: 'da', title: 'Automated portfolio report', goal: 'A dbt project with tests that produces a report without manual steps.',
    data: ['dbt and DuckDB starter', 'https://github.com/duckdb/dbt-duckdb'],
    steps: ['Load raw CSV files into DuckDB', 'Build staging and mart models', 'Add unique and not-null tests and one business rule test', 'Write the metric dictionary', 'Generate an Excel report with openpyxl from one command'],
    done: ['A fresh clone runs end to end', 'A bad row makes a test fail'],
    why: ['Why test there and not in the dashboard?', 'What happens if the source schema changes?'] },
  { id: 'ds-credit', role: 'ds', title: 'Credit risk model', goal: 'Predict default, choose a threshold by rupee cost and explain the result.',
    data: ['Home Credit Default Risk (Kaggle)', 'https://www.kaggle.com/c/home-credit-default-risk'],
    steps: ['Write the decision the model supports and the cost of each error', 'Split by time or customer before any feature work', 'Baseline with logistic regression, then LightGBM', 'Calibrate, then pick the threshold by cost', 'Explain with SHAP and report Gini, KS and PSI'],
    done: ['No feature uses information from after the decision date', 'The threshold has a money reason', 'Results on an untouched set'],
    why: ['Why this metric and not accuracy?', 'How did you check for leakage?', 'What would you monitor?'] },
  { id: 'ds-experiment', role: 'ds', title: 'Experiment and causal study', goal: 'Analyse an experiment, then estimate an effect without randomisation.',
    data: ['Hillstrom email experiment', 'https://blog.minethatdata.com/2008/03/minethatdata-e-mail-analytics-and-data.html'],
    steps: ['Write the test plan: metric, size, stop rule', 'Analyse the randomised result', 'Remove the randomisation on purpose and estimate with propensity scores', 'Compare both estimates', 'Run a placebo or refutation check'],
    done: ['The plan was written before the analysis', 'You can say why the two estimates differ'],
    why: ['What assumption does your causal estimate need?', 'What is CUPED buying you?'] },
  { id: 'ds-text', role: 'ds', title: 'Text system with evaluations', goal: 'Classify bank support queries and prove it works.',
    data: ['Banking77', 'https://huggingface.co/datasets/PolyAI/banking77'],
    steps: ['Baseline with TF-IDF and logistic regression', 'Try an embedding or fine-tuned model', 'Read 50 errors and group them', 'Compare cost, speed and accuracy', 'Write which one you would ship'],
    done: ['A frozen test set', 'An error table with counts'],
    why: ['Why not use an LLM for this?', 'Which mistakes matter most?'] },
  { id: 'ds-demand', role: 'ds', title: 'Demand forecasting', goal: 'Forecast sales with honest backtests.',
    data: ['M5 Walmart (Kaggle)', 'https://www.kaggle.com/c/m5-forecasting-accuracy'],
    steps: ['Plot the series and name its patterns', 'Set naive and seasonal-naive baselines', 'Backtest with rolling origins', 'Add a LightGBM model with lag features', 'Report where it loses to the baseline'],
    done: ['Every model is compared to the baseline', 'No future value leaks into a lag'],
    why: ['Why this horizon?', 'What does the business do with the forecast?'] },
  { id: 'ai-rag', role: 'ai', title: 'RAG system', goal: 'Answer questions over PDFs with hybrid search and an evaluation harness.',
    steps: ['Ingest and chunk documents three ways', 'Store embeddings and add keyword search', 'Combine with reciprocal rank fusion and re-rank', 'Serve with FastAPI', 'Write 15 to 50 test questions and score every change'],
    done: ['Answers cite their source chunk', 'A score drop is visible after a bad change'],
    why: ['Why this chunk size?', 'Why this vector store?', 'What broke?'] },
  { id: 'ai-agent', role: 'ai', title: 'Multi-tool agent', goal: 'A LangGraph agent with search, database and approval before risky actions.',
    steps: ['Hand-write a ReAct loop first', 'Rebuild it as a graph with state', 'Add tools with strict input schemas', 'Add memory with a checkpointer', 'Require approval before any irreversible step'],
    done: ['It stops after a step limit', 'A wrong tool choice is covered by a test'],
    why: ['Why an agent and not a chain?', 'How does it recover from a failed tool?'] },
  { id: 'ai-production', role: 'ai', title: 'Production-hardened agent', goal: 'Test, contain, deploy and watch the agent.',
    steps: ['Unit and integration tests with a fake model', 'Multi-stage non-root Docker image and Compose', 'CI that blocks merges on failure', 'Staging, manual approval, then production', 'Tracing, error monitoring and a written rollback'],
    done: ['A broken test blocks the merge', 'You have rolled back once on purpose'],
    why: ['What fails first at 100 times the traffic?', 'Where can secrets leak?'] },
];

export const readme = (p: Project) => `# ${p.title}

## Problem
${p.goal}

## How to run

## Architecture or approach

## Key decisions and why

## What broke and how I fixed it

## Results, and how I checked them

## What I would change at scale
`;
