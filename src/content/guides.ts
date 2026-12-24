export interface Guide { id: string; area: string; title: string; what?: string; cost?: string; setup?: string; task?: string; expect?: string; errors?: string; shutdown?: string; link?: string; checked?: string }

const titles: [string, string][] = [
  ['Data analysis', 'Excel: Power Query, pivot tables and the data model; Power BI Desktop; Tableau Public; BigQuery sandbox; dbt semantic layer with MetricFlow'],
  ['Data science', 'MLflow; PySpark on Databricks Free Edition; Kaggle; Evidently; uv with Jupyter'],
  ['Data and backend', 'Qdrant; MongoDB Atlas; Redis with a Celery worker; dbt with DuckDB'],
  ['Containers and deployment', 'Docker Desktop; Docker Compose; Kubernetes with minikube; GitHub Actions; GitHub Container Registry; Render or Cloud Run'],
  ['LLMs, agents and evaluation', 'Claude and OpenAI consoles; Tokenizer tools; LiteLLM; RAGAS; LangSmith; LangGraph Studio; MCP Inspector'],
  ['Notebooks and monitoring', 'Google Colab; Sentry'],
];

export const GUIDES: Guide[] = titles.flatMap(([area, list]) =>
  list.split('; ').map((title) => ({ id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'), area, title })));
