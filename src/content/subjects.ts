import type { Level, Role } from './schema';

export interface Subject { id: string; title: string; level: Record<Role, Level>; planned: string[] }

const s = (id: string, title: string, da: Level, ds: Level, ai: Level, planned: string): Subject =>
  ({ id, title, level: { da, ds, ai }, planned: planned.split('; ') });

// Array order is the suggested learning order.
export const SUBJECTS: Subject[] = [
  s('A', 'Python foundation', 2, 3, 3, 'Core syntax; Dicts; Functions; OOP; Type hints; Pydantic; Decorators; Context managers; Errors; Logging; Iterators; Asyncio; Testing'),
  s('Q', 'SQL', 4, 4, 3, 'Select and filter; Joins; Aggregation; CASE and NULL; Dates; CTEs; Window functions; Cohorts; Funnels; Retention; Deduplication; Gaps and islands; Fan-out; Reconciliation; Indexes; Partitions'),
  s('N', 'Statistics and probability', 3, 4, 2, 'Averages; Spread; Distributions; Probability; Bayes; Sampling; CLT; Intervals; Tests; Power; Multiple testing; Regression; Simpson; Correlation'),
  s('R', 'Data manipulation', 3, 3, 2, 'pandas basics; pandas 3 changes; NumPy; Cleaning and missing values; Merging and grouping; Exploratory analysis and charts; DuckDB and Polars; Excel reports with openpyxl'),
  s('V', 'Excel', 4, 1, 0, 'Lookups with XLOOKUP and INDEX/MATCH; SUMIFS and COUNTIFS; Dynamic arrays; Conditional formatting; Power Query import and cleaning; Merging in Power Query; Pivot tables; Data models and slicers; Error checking; Control totals; Workbook layout'),
  s('W', 'Power BI and dashboards', 4, 1, 0, 'Importing and shaping data; Star schema; Relationships and grain; Measures and calculated columns; Filter context; CALCULATE; Time intelligence; Share of total; Dashboard design; Drill-down and slicers; Row-level security; Refresh and DirectQuery; Dashboard performance; Tableau and Copilot'),
  s('X', 'Analytics engineering', 3, 3, 1, 'Grain, facts and dimensions; dbt models; dbt tests; Metric definitions; Semantic layers; AI-written SQL; Verifying AI output'),
  s('S', 'Experimentation and causal inference', 3, 3, 1, 'A/B test design; Primary and guardrail metrics; Sample size and stop rules; Peeking; Sample ratio mismatch; CUPED; DAGs and confounders; Matching; Propensity scores; Difference-in-differences; Synthetic control; Doubly robust estimation; Uplift; Refutation checks'),
  s('O', 'Classical ML', 0, 3, 2, 'Framing a model; Splits and validation; Leakage; Pipelines; Linear and logistic regression; Trees and forests; Gradient boosting; Metrics for imbalance; Thresholds by cost; Calibration; SHAP and explanations; Scorecards, WoE and IV; Gini, KS and PSI; Feature engineering; Clustering; PCA; Forecasting baselines; Rolling-origin backtests; Hyperparameter search; Tabular foundation models'),
  s('P', 'Deep learning and classical NLP', 0, 2, 2, 'Neural network basics; Backpropagation; Training problems; TF-IDF baseline; Embeddings; Self-attention; RoPE; Fine-tuned encoders; Model calibration in NLP'),
  s('C', 'LLMs and prompting', 1, 2, 3, 'How LLMs generate; Tokens and cost; Context windows; Sampling settings; Prompt structure; Few-shot; Structured output; Function calling; Streaming; Context engineering; Model routing; LoRA; KV cache; RoPE in LLMs; Prefill and decode; Hallucination'),
  s('D', 'RAG', 0, 2, 3, 'RAG flow; Chunking; Embeddings for retrieval; Vector databases; Hybrid search; Re-ranking; Query rewriting; Grounded answers; RAG evaluation; Keeping an index fresh'),
  s('E', 'Agents, LangGraph and MCP', 0, 1, 4, 'Agent vs chain; ReAct loop; Workflow patterns; Tool design; State; Routing; Checkpoints; Human in the loop; Memory; MCP; Multi-agent; Termination; Retries; Prompt injection; Permissions; Observability; Cost control'),
  s('G', 'LLMOps and evaluation', 0, 3, 3, 'Golden datasets; Error analysis; Code checks; LLM judges; Validating a judge; Regression evals in CI; Tracing; Prompt versioning; Cost monitoring; Semantic caching; Online monitoring; Feedback loops; Guardrails'),
  s('F', 'AI system design', 0, 1, 3, 'Request flow; Latency budgets; Cost, latency and accuracy; Agent patterns at scale; Data layer and memory tiers; A million queries a day; Support chatbot design'),
  s('H', 'Testing, CI/CD and deployment', 0, 2, 3, 'pytest and mocks; Integration tests; Linting; Docker images; Multi-stage builds; Compose; CI pipeline; Registry and tags; Staging and approval; Health checks and rollback; Secrets; Error monitoring'),
  s('B', 'Backend and databases', 0, 2, 3, 'REST and HTTP; Async HTTP with httpx; FastAPI routes; Validation and DI; Middleware; Auth basics; PostgreSQL schema design; Redis caching; MongoDB documents; Celery and queues; Kubernetes basics; Background jobs'),
  s('I', 'General system design', 0, 1, 2, 'Latency numbers; Storage; Caching strategies; Message queues; API styles; SQL vs NoSQL; Replication; Rate limiting; Load balancing; Microservices; CAP'),
  s('J', 'Coding drills', 0, 3, 3, 'Hashing; Two pointers; Sliding window; Fast and slow pointers; Stack; Binary search; Trees; Tries; Graphs; Heaps; Backtracking; Intervals; Linear regression from scratch; Logistic regression from scratch; k-means; AUC; Bootstrap; Train-test split'),
  s('T', 'Production ML', 0, 3, 2, 'Experiment tracking with MLflow; Model registry; Batch and online pipelines; Drift; PySpark; Privacy and the DPDP rules; Orchestration'),
  s('U', 'Business cases and storytelling', 4, 3, 1, 'KPI design; A metric dropped; Root-cause analysis; Seasonality and comparisons; Segmentation; New and returning customers; Build a model for X; Recommendations; Communicating uncertainty; Business memos'),
  s('K', 'Portfolio and project deep-dives', 3, 3, 3, 'Explaining a project; Why this and not that; What broke; Numbers you can defend; README writing; Take-home defence; Using AI honestly'),
  s('L', 'Git, uv, config and extras', 2, 2, 2, 'Git basics; Branches and reviews; uv and environments; Config and .env; Structured logging; Handling personal data'),
  s('M', 'HR and behavioural', 3, 3, 3, 'Tell me about yourself; Why this role; A failure; A conflict; Ownership; Learning fast; Salary and notice; Questions to ask'),
];

export const subjectById = new Map(SUBJECTS.map((x) => [x.id, x]));
export const STAGE1 = ['A', 'Q', 'N', 'E', 'M'];
