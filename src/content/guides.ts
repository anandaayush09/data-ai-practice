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
  'mlflow': {
    what: 'Records each training run (settings, scores, the model file) and shows them in a local web page, so you can compare runs and register the one you keep.',
    cost: 'Free and open source when you run it yourself.',
    setup: `In a virtual environment:
pip install mlflow scikit-learn
mlflow server --port 5000`,
    task: `1. In a second terminal with the same environment, write a script that starts with:
mlflow.set_tracking_uri("http://localhost:5000")
mlflow.set_experiment("first")
mlflow.sklearn.autolog()
2. Train a LogisticRegression on the iris data and run the script.
3. Change C and run it again.
4. Open http://localhost:5000, select both runs and compare.`,
    expect: 'Two runs with their parameters, training scores and a saved model each. The comparison view shows which setting changed.',
    errors: `Runs do not appear: the script is not pointing at the server; check set_tracking_uri.
Port in use: pick another with --port and use the same number in the script.`,
    shutdown: 'Ctrl+C in the server terminal. The run data stays in the folder you started it from.',
    link: 'https://mlflow.org/docs/latest/ml/tracking/quickstart/',
  },
  'pyspark-on-databricks-free-edition': {
    what: 'A free, serverless Databricks workspace in the browser for practising Spark DataFrames and SQL without installing a cluster.',
    cost: 'No cost, with quotas. If you exceed them, compute stops for the rest of the day, or in extreme cases the month. Internet access from notebooks is limited to trusted sites, and there is no support guarantee.',
    setup: 'Sign up from the page below and accept the terms yourself. It replaced the old Community Edition.',
    task: `1. Create a notebook attached to serverless compute.
2. df = spark.read.table("samples.nyctaxi.trips"); display(df.limit(10))
3. from pyspark.sql import functions as F
   out = df.groupBy("pickup_zip").agg(F.count("*").alias("trips"), F.avg("fare_amount").alias("avg_fare")).orderBy(F.desc("trips"))
   display(out.limit(10))
4. out.explain() and find the exchange step, which is the shuffle.
5. Write the same query in a SQL cell and compare the results.`,
    expect: 'The same ten rows from PySpark and SQL, and a plan that shows a shuffle for the group by.',
    errors: `Table not found: browse the samples catalogue for the current names.
Custom cluster settings unavailable: Free Edition is serverless only.
Compute unavailable: the daily quota is used up.`,
    shutdown: 'Serverless compute detaches when idle. Delete notebooks and tables you no longer need.',
    link: 'https://docs.databricks.com/aws/en/getting-started/free-edition-limitations',
  },
  'kaggle': {
    what: 'Datasets, competitions and hosted notebooks. The command line tool downloads data and submits results.',
    cost: 'Free. Each competition and dataset has its own rules and licence; read them before using the data elsewhere.',
    setup: `pip install kaggle
kaggle auth login
(or create a token at kaggle.com/settings/api and set KAGGLE_API_TOKEN; keep it out of your repository)`,
    task: `1. Join the Titanic getting-started competition on its page and accept its rules yourself.
2. kaggle competitions download -c titanic
3. Train a simple model and write submission.csv with PassengerId and Survived.
4. kaggle competitions submit -c titanic -f submission.csv -m "baseline"
5. Compare the public score with your own cross-validation score.`,
    expect: 'A score on the leaderboard. A gap between it and your cross-validation is worth explaining.',
    errors: `403 on download: you have not accepted the competition rules.
Unauthorised: the login or token is missing or expired.`,
    shutdown: 'Nothing runs locally. Revoke unused tokens in Settings.',
    link: 'https://github.com/Kaggle/kaggle-cli/blob/main/docs/README.md',
  },
  'evidently': {
    what: 'An open-source Python library that compares two datasets or a model’s outputs and reports drift and quality.',
    cost: 'The library is free. A hosted service exists separately and is not needed here.',
    setup: 'pip install evidently pandas',
    task: `1. Load a dataset and split it into a reference half and a current half.
2. In the current half, shift one numeric column, for example multiply it by 1.3.
3. from evidently import Report
   from evidently.presets import DataDriftPreset
   result = Report([DataDriftPreset()]).run(current, reference)
4. result.save_html("drift.html") and open the file.`,
    expect: 'The column you shifted is flagged as drifted; the untouched ones are not.',
    errors: `Import errors on older examples: the library changed its API; follow the current quickstart.
Everything drifts: the two halves were not split at random.`,
    shutdown: 'Nothing keeps running.',
    link: 'https://docs.evidentlyai.com/quickstart_ml',
  },
  'uv-with-jupyter': {
    what: 'uv manages Python versions, environments and packages. It can start Jupyter against a project without installing Jupyter into it.',
    cost: 'Free.',
    setup: `winget install astral-sh.uv
uv init study
cd study
uv add pandas`,
    task: `1. uv add --dev ipykernel
2. uv run ipython kernel install --user --env VIRTUAL_ENV "$PWD\\.venv" --name=study
3. uv run --with jupyter jupyter lab
4. Create a notebook with the study kernel and import pandas.
5. In a cell run !uv add scikit-learn and check pyproject.toml changed.`,
    expect: 'JupyterLab opens on localhost:8888 and both packages import; pyproject.toml and uv.lock list them.',
    errors: `ModuleNotFoundError: the notebook uses another kernel; choose study.
Port 8888 busy: Jupyter picks the next port; use the link it prints.`,
    shutdown: 'Ctrl+C in the terminal. jupyter kernelspec uninstall study removes the kernel.',
    link: 'https://docs.astral.sh/uv/guides/integration/jupyter/',
  },
  'qdrant': {
    what: 'A database for vectors and their metadata, with filtering and a web dashboard.',
    cost: 'Free to run yourself. Hosted plans are separate.',
    setup: `Needs Docker Desktop.
docker run -p 6333:6333 -p 6334:6334 -v "$PWD\\qdrant_storage:/qdrant/storage" qdrant/qdrant
pip install qdrant-client
This local setup has no authentication: do not expose the ports to a network.`,
    task: `1. client = QdrantClient(url="http://localhost:6333")
2. Create a collection with vectors_config=VectorParams(size=4, distance=Distance.COSINE).
3. Upsert a few PointStruct items with a tenant field in the payload.
4. client.query_points(...) for the nearest two, then add a filter on tenant.
5. Open http://localhost:6333/dashboard and look at the points.`,
    expect: 'The filtered query returns only that tenant’s points, even when another tenant’s vector is closer.',
    errors: `Connection refused: the container is not running; check docker ps.
Wrong vector size: it must match the collection.`,
    shutdown: 'Ctrl+C or docker stop. Delete the qdrant_storage folder to erase the data.',
    link: 'https://qdrant.tech/documentation/quickstart/',
  },
  'mongodb-atlas': {
    what: 'Hosted MongoDB. A Free cluster is enough to practise documents, indexes and aggregation.',
    cost: 'Free cluster: 0.5 GB of storage, 500 connections, one per project. It is paused after 30 days with no connections.',
    setup: `Sign up, accept the terms and create a Free cluster yourself. Add a database user, allow only your own IP address, and copy the connection string into an environment variable, never into code.
pip install pymongo`,
    task: `1. client = MongoClient(os.environ["MONGO_URI"])
2. Insert ten order documents with city, status, amount and an items array.
3. Aggregate the paid total by city.
4. Run the query with .explain(), create an index on status, and run it again.`,
    expect: 'Totals that match a hand calculation, and a plan that changes from a collection scan to an index scan.',
    errors: `Timeout: your current IP is not on the access list.
Authentication failed: it is the database user’s password, not your account’s; encode special characters in the string.`,
    shutdown: 'Terminate the cluster if you are done, and remove the IP entry.',
    link: 'https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/',
  },
  'redis-with-a-celery-worker': {
    what: 'Redis holds the queue; a Celery worker takes tasks from it and runs them outside your web process.',
    cost: 'Free. Needs Docker Desktop for Redis.',
    setup: `docker run -d --name redis -p 6379:6379 redis
pip install celery redis
Celery does not officially support Windows; for practice start the worker with --pool=solo.`,
    task: `1. tasks.py:
app = Celery("tasks", broker="redis://localhost", backend="redis://localhost")
@app.task
def add(x, y): return x + y
2. celery -A tasks worker --loglevel=INFO --pool=solo
3. In another terminal: from tasks import add; r = add.delay(4, 4); r.get(timeout=5)
4. Stop the worker, call add.delay again, then restart the worker.`,
    expect: '8 is returned. A task sent while the worker was down is processed when it returns.',
    errors: `Unacknowledged or permission errors on Windows: add --pool=solo.
get() times out: the worker is not running or no result backend is set.`,
    shutdown: 'Ctrl+C the worker, then docker stop redis and docker rm redis.',
    link: 'https://docs.celeryq.dev/en/stable/getting-started/first-steps-with-celery.html',
  },
  'docker-desktop': {
    what: 'Runs containers on your laptop: an application packaged with everything it needs.',
    cost: 'Free for personal use and small businesses. Companies with more than 250 employees or more than 10 million US dollars in revenue need a paid subscription.',
    setup: 'Needs virtualisation turned on, WSL 2 and 8 GB of RAM. Your laptop is Windows 11 Home: the install page lists Pro, Enterprise and Education in its requirements but also says Home can run Linux containers, so read it before installing. Accept the licence yourself.',
    task: `1. docker run hello-world
2. Write app.py that prints a line, and a Dockerfile:
FROM python:3.13-slim
COPY app.py .
CMD ["python", "app.py"]
3. docker build -t first .
4. docker run --rm first
5. Change app.py, build again and watch which layers are reused.`,
    expect: 'The welcome message, then your line. The second build reuses the base layer.',
    errors: `Cannot connect to the daemon: Docker Desktop is not running.
WSL errors: run wsl --update in an administrator terminal.
Virtualisation not detected: enable it in the BIOS.`,
    shutdown: 'Quit Docker Desktop from the tray. docker system prune removes unused data; read what it lists before confirming.',
    link: 'https://docs.docker.com/desktop/setup/install/windows-install/',
  },
  'docker-compose': {
    what: 'Describes several containers and their connections in one file and starts them together.',
    cost: 'Included with Docker Desktop.',
    setup: 'Install Docker Desktop. Make a folder with a small web app that counts visits in Redis.',
    task: `1. Write compose.yaml with a web service built from your folder, port 8000, and a redis service using redis:alpine.
2. The app reaches Redis by the service name redis, not localhost.
3. docker compose up --build
4. Open http://localhost:8000 a few times.
5. docker compose down, then up again. Then add a volume for Redis data and repeat.`,
    expect: 'The count rises. Without a volume it resets after down; with one it survives.',
    errors: `Web starts before Redis is ready: add a healthcheck and depends_on with condition service_healthy.
Connection refused to localhost: use the service name.`,
    shutdown: 'docker compose down; add --volumes only if you want the data deleted.',
    link: 'https://docs.docker.com/compose/gettingstarted/',
  },
  'kubernetes-with-minikube': {
    what: 'A one-machine Kubernetes cluster for learning deployments, services and scaling.',
    cost: 'Free. Needs 2 CPUs, 2 GB of free memory, 20 GB of disk and a container or VM driver such as Docker.',
    setup: `winget install Kubernetes.minikube
minikube start`,
    task: `1. minikube kubectl -- create deployment hello --image=kicbase/echo-server:1.0
2. minikube kubectl -- expose deployment hello --type=NodePort --port=8080
3. minikube service hello
4. minikube kubectl -- scale deployment hello --replicas=3
5. minikube kubectl -- get pods, delete one, and list them again.`,
    expect: 'The page answers, three pods run, and a deleted pod is replaced on its own.',
    errors: `Start fails: Docker is not running or virtualisation is off.
ImagePullBackOff: the image name is wrong or there is no network.`,
    shutdown: 'minikube stop, or minikube delete to remove the cluster.',
    link: 'https://minikube.sigs.k8s.io/docs/start/',
  },
  'github-actions': {
    what: 'Runs your tests and deploys on GitHub’s machines when you push or open a pull request.',
    cost: 'Standard runners are free for public repositories. Private repositories get a monthly allowance, then are billed.',
    setup: 'A repository you own with at least one test.',
    task: `1. Add .github/workflows/test.yml:
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-python@v6
        with: { python-version: "3.13" }
      - run: pip install pytest
      - run: pytest
2. Commit and push, then open the Actions tab.
3. Break a test on a branch and open a pull request.
4. In branch settings, require the check before merging.`,
    expect: 'A green run on main, a red one on the broken branch, and merging blocked.',
    errors: `No run appears: the file is not under .github/workflows or the YAML is invalid.
Works locally, fails there: a missing dependency or a path with different capital letters.`,
    shutdown: 'Disable the workflow in the Actions tab if you do not want it to run.',
    link: 'https://docs.github.com/en/actions/get-started/quickstart',
  },
  'github-container-registry': {
    what: 'Stores container images at ghcr.io, linked to your GitHub account or repository.',
    cost: 'GitHub describes Packages as free for public packages; private ones have an allowance. Check the billing page before storing large images.',
    setup: 'For pushing from your laptop, create a personal access token (classic) with write:packages yourself; inside Actions use the built-in GITHUB_TOKEN instead.',
    task: `1. In a workflow, give the job permissions: packages: write, contents: read.
2. Log in with docker/login-action to ghcr.io using github.actor and secrets.GITHUB_TOKEN.
3. Build and push ghcr.io/YOUR_NAME/first:\${{ github.sha }}.
4. Check the package page, then pull it on your laptop with docker pull.`,
    expect: 'The image appears under your packages, tagged with the commit that built it.',
    errors: `denied: the job lacks packages: write, or the token lacks the scope.
Name rejected: image names must be lower case.`,
    shutdown: 'Delete old versions from the package settings. Revoke any token you made.',
    link: 'https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry',
  },
  'render-or-cloud-run': {
    what: 'Services that run your web app from a repository or container and give it a public address.',
    cost: 'Render has a free web service: it sleeps after 15 minutes without traffic, takes about a minute to wake, loses local files, shares 750 hours a month, and its free Postgres expires after 30 days. Cloud Run needs a billing account; idle services are not charged, but stored images can be.',
    setup: 'Push a FastAPI app with requirements.txt and a /health route to GitHub. Create the account and accept the terms yourself.',
    task: `Render:
1. New > Web Service, pick the repository, choose the Free instance.
2. Start command: uvicorn main:app --host 0.0.0.0 --port $PORT
3. Open the address and /health, wait 20 minutes, and time the next request.
Cloud Run (only if you accept billing):
1. gcloud init, then gcloud run deploy --source .`,
    expect: 'A public HTTPS address that answers, and on the free plan a slow first request after idling.',
    errors: `Deploy succeeds but unreachable: the app must listen on 0.0.0.0 and the given port.
Data disappears: the free filesystem is temporary; use a database.`,
    shutdown: 'Suspend or delete the service. On Google Cloud also delete the image repository: gcloud run services delete NAME --region REGION.',
    link: 'https://render.com/docs/free',
  },
  'claude-and-openai-consoles': {
    what: 'Web pages for developers: try prompts, compare models and settings, read token usage, create API keys and set spending limits. They are separate from the chat apps.',
    cost: 'API use is paid per token from the console account, not from a chat subscription. Set a low spending limit first. Check the pricing page for current figures.',
    setup: `Claude: platform.claude.com. OpenAI: platform.openai.com. Create accounts yourself.
For scripts, Anthropic’s CLI can sign in through the browser (ant auth login), so there is no key to create. If you use keys, keep them in environment variables, never in code. If Claude Code then warns that its own login is ending, run /login there so it does not switch to this sign-in.`,
    task: `1. Set a monthly spending limit in billing.
2. In the playground, write a system prompt that returns a ticket priority as JSON.
3. Try five different tickets, including an unclear one.
4. Note input and output tokens for each and multiply by the listed prices.
5. Switch to a smaller model and compare quality and cost.`,
    expect: 'You can say what one request costs, and whether the smaller model is good enough on your five cases.',
    errors: `Credit or quota error: no credit on the console account.
401: wrong or expired key or sign-in.
429: rate limit; wait and retry.`,
    shutdown: 'Delete unused keys and check the usage page after a day.',
    link: 'https://platform.claude.com/docs/en/get-started',
  },
  'tokenizer-tools': {
    what: 'Show how text becomes tokens, which decides cost and what fits in the context window.',
    cost: 'Free. tiktoken runs locally for OpenAI models; for Claude use the API’s token counting, since tokenizers differ between providers.',
    setup: 'pip install tiktoken',
    task: `1. enc = tiktoken.get_encoding("o200k_base")
2. Count len(enc.encode(text)) for an English paragraph, the same in Hindi, and a block of code.
3. Print [enc.decode([t]) for t in enc.encode("unbelievably")].
4. Estimate the monthly cost of 1,000 such requests a day with the current price.`,
    expect: 'The Hindi text and the code use more tokens per character than plain English.',
    errors: `Counts differ from the bill: chat formatting adds tokens, or you used another model’s tokenizer.`,
    shutdown: 'Nothing keeps running.',
    link: 'https://github.com/openai/tiktoken',
  },
  'litellm': {
    what: 'One interface for many model providers, as a Python library or a local proxy with fallbacks and spending limits.',
    cost: 'The open-source library and proxy are free; you pay the providers you call.',
    setup: `pip install litellm  (library)
uv tool install "litellm[proxy]"  (proxy, Python 3.10 or later)
Set the provider’s key in the environment. LiteLLM holds your keys, so keep it updated and pin the version.`,
    task: `1. from litellm import completion
2. Call completion(model="<provider>/<model>", messages=[...]) with a model from your provider’s list.
3. Print the reply and the token usage.
4. Add a fallback to a second model and force the first to fail with a wrong name.
5. Start the proxy with litellm --model <provider>/<model> and call http://localhost:4000 with any OpenAI-style client.`,
    expect: 'The same code works across providers, and the fallback answers when the first model fails.',
    errors: `Unknown provider: the model name needs its provider prefix.
Parameter not supported: the model rejects it; remove it.`,
    shutdown: 'Ctrl+C the proxy.',
    link: 'https://docs.litellm.ai/docs/',
  },
  'ragas': {
    what: 'A library of evaluation metrics for retrieval and generated answers.',
    cost: 'Free library; the metrics that use a model cost that model’s tokens.',
    setup: `uvx ragas quickstart rag_eval
cd rag_eval
uv sync
Set your model key as the project README shows.`,
    task: `1. Run the example with uv run python evals.py and open the results file.
2. Replace the sample cases with ten of your own, including two the documents cannot answer.
3. Run again.
4. Read every low score yourself and note where you disagree with the judge.`,
    expect: 'A table of scores per question. Disagreements show how far to trust the metric.',
    errors: `Authentication error: the key is not set in that terminal.
Old examples fail: the API changes between versions; follow the current quickstart.`,
    shutdown: 'Nothing keeps running.',
    link: 'https://docs.ragas.io/en/stable/getstarted/quickstart/',
  },
  'langsmith': {
    what: 'A hosted service that records traces of model calls and runs evaluations.',
    cost: 'A free Developer plan with one seat and a monthly trace allowance (5,000 base traces was listed on the checked date). Traces leave your laptop, so use no private data.',
    setup: `Create an account and key yourself.
pip install -U langsmith
Set LANGSMITH_TRACING=true and LANGSMITH_API_KEY in the environment.`,
    task: `1. Decorate two functions with @traceable: a retrieve step and an answer step that calls it.
2. Run it on three questions.
3. Open the project in the web app and expand a trace.
4. Save one trace to a dataset and write what a correct answer must contain.`,
    expect: 'A tree per request with inputs, outputs and timings for each step.',
    errors: `No traces: the variables are not set in the process that runs the code.
Key rejected: the account may be in another region, which needs its own endpoint setting.`,
    shutdown: 'Unset LANGSMITH_TRACING and delete the key if unused.',
    link: 'https://docs.langchain.com/langsmith/observability-quickstart',
  },
  'langgraph-studio': {
    what: 'A web interface for running and inspecting a LangGraph agent on your laptop: state at each node, pauses and replays.',
    cost: 'The local server is free; the Studio page needs a LangSmith account.',
    setup: `Python 3.11 or later.
pip install --upgrade "langgraph-cli[inmem]"
Add LANGSMITH_TRACING=false to .env if no data should leave your server.`,
    task: `1. In your agent project add langgraph.json pointing at your compiled graph.
2. langgraph dev
3. Open the Studio link it prints.
4. Run the agent, inspect the state after each node.
5. Add an interrupt before a risky tool, then approve it from Studio.`,
    expect: 'The graph is drawn, each step shows its state, and the run waits at the interrupt.',
    errors: `Graph not found: the path in langgraph.json is wrong.
Safari cannot reach localhost: start with --tunnel.`,
    shutdown: 'Ctrl+C the server.',
    link: 'https://docs.langchain.com/oss/python/langgraph/studio',
  },
  'mcp-inspector': {
    what: 'A tool for calling an MCP server by hand to see its tools, schemas and errors.',
    cost: 'Free.',
    setup: 'Needs a recent Node.js (the page lists 22.23.4, 24.22.1 or 26.12.1 and later). No install.',
    task: `1. Write a small MCP server with one tool.
2. npx @modelcontextprotocol/inspector uv run server.py
3. Open the printed link, which carries a one-time token.
4. List tools and call yours with good and bad arguments.
5. Check what a model would see: name, description and schema.`,
    expect: 'The tool appears with its schema; bad arguments return a clear error rather than a crash.',
    errors: `Server disconnects: it printed to standard output, which carries the protocol; log to standard error.
Node too old: update it.`,
    shutdown: 'Ctrl+C. Do not share the link with its token.',
    link: 'https://modelcontextprotocol.io/docs/tools/inspector',
  },
  'google-colab': {
    what: 'Jupyter notebooks running on Google’s machines, with free access to GPUs when available. Useful for PyTorch, LoRA, SHAP and DoWhy.',
    cost: 'Free tier with limits that change and are not guaranteed; paid plans buy more.',
    setup: 'Open colab.research.google.com with a Google account.',
    task: `1. New notebook, Runtime > Change runtime type > GPU.
2. Run !nvidia-smi.
3. Train a small PyTorch model on the CPU and then the GPU and time both.
4. Save the weights to Drive, restart the runtime and load them.`,
    expect: 'The GPU name is shown and training is faster; files not saved to Drive are gone after a restart.',
    errors: `No GPU available: try later, or use the CPU.
Runtime disconnected: it was idle or reached its maximum lifetime.`,
    shutdown: 'Runtime > Disconnect and delete runtime.',
    link: 'https://research.google.com/colaboratory/faq.html',
  },
  'sentry': {
    what: 'Collects errors from your running application, groups them and shows the stack trace and context.',
    cost: 'A free Developer plan (new accounts begin with a 14-day trial, then move to it). It listed 5,000 errors a month on the checked date.',
    setup: `Create an account and a Python project yourself and copy its DSN.
pip install sentry-sdk`,
    task: `1. At start-up: sentry_sdk.init(dsn=os.environ["SENTRY_DSN"], send_default_pii=False)
2. Add a route that does 1 / 0 and call it.
3. Open Issues and read the event.
4. Trigger it five times and see them grouped.
5. Check that no personal data appears in the event.`,
    expect: 'One issue with five events, the failing line highlighted.',
    errors: `Nothing arrives: the DSN is unset or init runs after the error.
Too much data sent: turn off personal data and scrub fields.`,
    shutdown: 'Remove the DSN from the environment or disable the project key.',
    link: 'https://docs.sentry.io/platforms/python/',
  },
};

export const GUIDES: Guide[] = titles.flatMap(([area, list]) =>
  list.split('; ').map((title) => {
    const id = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return { id, area, title, ...(WRITTEN[id] && { ...WRITTEN[id], checked: CHECKED }) };
  }));
