export interface Guide { id: string; area: string; title: string; what?: string; cost?: string; setup?: string; task?: string; expect?: string; errors?: string; shutdown?: string; link?: string; checked?: string }

const titles: [string, string][] = [
  ['Data analysis', 'Excel: Power Query, pivot tables and the data model; Power BI Desktop; Tableau Public; BigQuery sandbox; dbt semantic layer with MetricFlow'],
  ['Data science', 'MLflow; PySpark on Databricks Free Edition; Kaggle; Evidently; uv with Jupyter'],
  ['Data and backend', 'Qdrant; MongoDB Atlas; Redis with a Celery worker; dbt with DuckDB'],
  ['Containers and deployment', 'Docker Desktop; Docker Compose; Kubernetes with minikube; GitHub Actions; GitHub Container Registry; Render or Cloud Run'],
  ['LLMs, agents and evaluation', 'Claude and OpenAI consoles; Tokenizer tools; LiteLLM; RAGAS; LangSmith; LangGraph Studio; MCP Inspector'],
  ['Notebooks and monitoring', 'Google Colab; Sentry'],
];

const CHECKED = '24 December 2026';
type Text = Omit<Guide, 'id' | 'area' | 'title' | 'checked'>;

// Written in our own words from the linked official page. Prices and limits change: the link is the source of truth.
const WRITTEN: Record<string, Text> = {
  'excel-power-query-pivot-tables-and-the-data-model': {
    what: 'Power Query records your cleaning steps and replays them on refresh. A pivot table summarises rows. The data model relates several tables so one pivot can use them all.',
    cost: 'Part of Microsoft 365 or Excel, which is already on your laptop. Power Query runs on Windows, Mac and the web; the data model work below is easiest on Windows.',
    setup: 'Download sales.csv and products.csv from any Excel file task in this app.',
    task: `1. Data > Get Data > From File > From Text/CSV, pick sales.csv, then Transform Data.
2. Right-click region > Transform > Trim, then Capitalize Each Word.
3. Select all columns > Remove Rows > Remove Duplicates.
4. Load products.csv the same way.
5. Home > Close & Load To > Only Create Connection, and tick Add this data to the Data Model.
6. Power Pivot (or Data > Data Tools > Relationships): relate sales[product] to products[product].
7. Insert PivotTable from the data model: category in Rows, sum of amount in Values, status in Filters set to paid.`,
    expect: 'Bags 176400, Home 118650, Stationery 22500.',
    errors: `Totals too high: duplicates were not removed, or products has a repeated key.
The same figure on every row: the relationship is missing.
Amount shows as Count: the column was read as text; set its type in Power Query.`,
    shutdown: 'Save and close. Nothing keeps running.',
    link: 'https://support.microsoft.com/en-us/excel/about-power-query-in-excel',
  },
  'power-bi-desktop': {
    what: 'Builds data models, DAX measures and report pages on your laptop. Publishing to the Power BI service shares them.',
    cost: 'Power BI Desktop is free and Windows only. Sharing through the service needs a work or school account and usually a paid licence; check current terms before relying on it.',
    setup: 'Already on your laptop. Otherwise install it from the Microsoft Store, which updates itself and needs no administrator rights.',
    task: `1. Get data > Text/CSV > sales.csv > Transform Data; clean region and remove duplicates as in the Excel guide, then Close & Apply.
2. Load products.csv and, in Model view, check a one-to-many line from products to sales on product.
3. New measure: Paid sales = CALCULATE(SUM(sales[amount]), sales[status] = "paid")
4. Add a card with Paid sales, a bar chart by category and a slicer on region.`,
    expect: 'The card shows 317550; choosing North in the slicer shows 64560.',
    errors: `A relationship shows many-to-many: the products key is not unique.
A card shows blank: a filter value does not match the data, for example Paid against paid.
Month names sort alphabetically: set Sort by column.`,
    shutdown: 'Save the .pbix file and close.',
    link: 'https://learn.microsoft.com/en-us/power-bi/fundamentals/desktop-get-the-desktop',
  },
  'tableau-public': {
    what: 'The free edition of Tableau for learning: drag fields onto shelves to build charts and dashboards.',
    cost: 'Free, not for commercial use. Anything you publish to Tableau Public can be seen and downloaded by anyone, so use only made-up or public data.',
    setup: 'Download the Desktop Public Edition for Windows from public.tableau.com. It can save workbooks to your laptop without publishing.',
    task: `1. Connect > Text file > sales.csv.
2. Drag region to Rows and amount to Columns, and put status on Filters set to paid.
3. New calculated field: { FIXED [Region] : SUM([Amount]) }, a level-of-detail expression.
4. Make a dashboard with the bar chart, then save it to your computer.`,
    expect: 'A bar for each region. The file has untidy spellings and duplicate rows on purpose, so if a region appears twice or a total is higher than your Power BI figure, that is why.',
    errors: `Several bars for one region: group the values or use a calculated field with TRIM and UPPER.
Sums look doubled: the file holds duplicate rows; remove them before connecting.`,
    shutdown: 'Close the app. Delete anything you published by mistake from your profile.',
    link: 'https://help.tableau.com/current/pro/desktop/en-us/publish_workbooks_tableaupublic.htm',
  },
  'bigquery-sandbox': {
    what: 'Google’s cloud data warehouse, usable without a payment method, for practising SQL at scale and reading query cost.',
    cost: 'No card or billing account. 10 GiB of storage over the life of the sandbox (deleting does not give it back), 1 TiB of query data a month, and tables expire after 60 days.',
    setup: 'Open console.cloud.google.com/bigquery with a Google account and create a project. Read and accept the terms yourself.',
    task: `1. Add data > star a public dataset, for example bigquery-public-data.samples.shakespeare.
2. Paste: SELECT corpus, SUM(word_count) AS words FROM \`bigquery-public-data.samples.shakespeare\` GROUP BY corpus ORDER BY words DESC LIMIT 5
3. Before running, read the estimate of bytes to be processed.
4. Change SELECT to SELECT * without grouping and compare the estimate.`,
    expect: 'Five plays or poems with their word counts, and a larger byte estimate when more columns are read.',
    errors: `DML or streaming not allowed: the sandbox does not support them; turn on billing only if you mean to pay.
Table disappeared: it expired after 60 days.
LIMIT did not lower the cost: bytes depend on the columns and partitions read.`,
    shutdown: 'Nothing runs between queries. Delete the project if you no longer want it.',
    link: 'https://docs.cloud.google.com/bigquery/docs/sandbox',
  },
  'dbt-semantic-layer-with-metricflow': {
    what: 'MetricFlow defines metrics once on top of dbt models and writes the SQL for each question. Locally you query it from the command line; the hosted APIs need a dbt platform plan.',
    cost: 'Free for local use.',
    setup: `Do the dbt with DuckDB guide first. Then, in the same virtual environment (Python 3.8 to 3.12):
python -m pip install "dbt-metricflow[dbt-duckdb]"`,
    task: `1. Add a daily time spine model and mark its date column under time_spine in YAML.
2. In a YAML file, declare a semantic model on your orders model: a primary entity order, a time dimension order_date and a measure amount with sum.
3. Declare a simple metric revenue on that measure.
4. dbt build, then mf validate-configs
5. mf list metrics
6. mf query --metrics revenue --group-by metric_time__month`,
    expect: 'Validation passes, revenue is listed, and the query prints one row per month that matches the same total from plain SQL.',
    errors: `No time spine: add the model and its time_spine block.
mf not found: activate the virtual environment you installed into.
YAML keys rejected: the spec changes between dbt versions, so follow the page for your version.`,
    shutdown: 'Deactivate the virtual environment. Nothing keeps running.',
    link: 'https://docs.getdbt.com/docs/build/metricflow-commands',
  },
  'dbt-with-duckdb': {
    what: 'dbt builds tables from SELECT files and tests them; DuckDB is a database in one local file. Together they are a warehouse project on your laptop.',
    cost: 'Free.',
    setup: `python -m venv .venv
.venv\\Scripts\\activate
python -m pip install dbt-duckdb
dbt init shop, then put this in profiles.yml: type: duckdb, path: "dbt.duckdb"`,
    task: `1. Copy sales.csv and products.csv into the seeds folder, then dbt seed.
2. models/stg_sales.sql: select distinct order_id, order_date, trim(lower(region)) as region, product, qty, amount, status from {{ ref('sales') }}
3. models/fct_paid.sql: select * from {{ ref('stg_sales') }} where status = 'paid'
4. In a YAML file, add unique and not_null tests on order_id of stg_sales.
5. dbt build`,
    expect: 'The seeds load, both models build and the tests pass. Remove distinct from the staging model and the unique test fails, which is the point.',
    errors: `Profile not found: run dbt debug and check the profile name matches dbt_project.yml.
Database is locked: another program has the .duckdb file open.
Model not found in ref: the name must match the file name.`,
    shutdown: 'deactivate. Delete dbt.duckdb to start again.',
    link: 'https://github.com/duckdb/dbt-duckdb',
  },
};

export const GUIDES: Guide[] = titles.flatMap(([area, list]) =>
  list.split('; ').map((title) => {
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return { id, area, title, ...(WRITTEN[id] && { ...WRITTEN[id], checked: CHECKED }) };
  }));
