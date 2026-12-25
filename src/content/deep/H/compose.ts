import { d, r } from '../../schema';
export default d({
  teach: "**Docker Compose** describes several containers in one file, so an application, its database and its cache start together with one command.\n\n### What the file holds\nEach **service** has an image or a build folder, ports, environment variables, volumes and health checks.\n\n### Networking\nServices on the same project reach each other **by service name**: the app connects to `db:5432`. Inside a container, `localhost` means that container itself, which is the most common connection error. A `ports` entry is only needed to reach a service from your own machine.\n\n### Start order\nBy default Compose waits only for a dependency to be **running**, not ready. A database may need several more seconds. Give it a `healthcheck` and use `depends_on` with `condition: service_healthy`. The app should still retry, because the database can restart later.\n\n### Data\nA named **volume** keeps database files when containers are replaced. Removing volumes deletes the data, so know which command does that.\n\n### Configuration\nPut settings in environment variables, keep real secrets in an ignored file or a secret store, and commit an example file with empty values.\n\n### Where it fits\nExcellent for local development, tests and a single small server. It does not move containers to another machine or manage many hosts; that is the job of an orchestrator such as Kubernetes.\n\n### Debugging\nCheck which services are running and healthy, then read the logs of the failing one before changing the file.\n\n### Common mistakes\n- Connecting to `localhost` from one service to another.\n- Believing `depends_on` alone means ready.\n- No volume for the database.\n- Passwords committed in the file.",
  example: { kind: "python",
      code: r`services = {'db': [], 'cache': [], 'api': ['db', 'cache'], 'worker': ['api', 'cache']}
started = []
while len(started) < len(services):
    wave = sorted(s for s, needs in services.items() if s not in started and all(n in started for n in needs))
    print('start:', wave)
    started += wave`,
      output: "start: ['cache', 'db']\nstart: ['api']\nstart: ['worker']",
      steps: ["Each service lists what it depends on.", "Services with no unmet need start together.", "api waits for both the database and the cache.", "Starting is not the same as being ready."] },
  practice: [
    { kind: "choice", prompt: "Inside the api container, what address reaches the database service named db?",
      options: ["db and the database port, using the service name on the shared network", "localhost and the database port, because both run on the same laptop", "127.0.0.1 and the port that is published to the outside of the machine", "The name of the image that the database service was built or pulled from"],
      answer: [0], why: "Each container has its own localhost." },
    { kind: "python", prompt: "Write `wait_for(check, attempts)`: call `check()` up to `attempts` times until it returns True. Return the number of the successful attempt, or 0.",
      starter: r`def wait_for(check, attempts):
    return 1 if check() else 0`,
      solution: r`def wait_for(check, attempts):
    for n in range(1, attempts + 1):
        if check():
            return n
    return 0`,
      tests: r`r = iter([False, False, True])
assert wait_for(lambda: next(r), 5) == 3
assert wait_for(lambda: False, 3) == 0` },
    { kind: "python", prompt: "The app cannot connect in Compose. Fix `db_url`: use `DB_HOST`, defaulting to the service name `db`.", bug: true,
      starter: r`def db_url(env):
    return 'postgresql://app@localhost:5432/shop'`,
      solution: r`def db_url(env):
    return f"postgresql://app@{env.get('DB_HOST', 'db')}:5432/shop"`,
      tests: r`assert db_url({}) == 'postgresql://app@db:5432/shop'
assert db_url({'DB_HOST': 'pg.internal'}) == 'postgresql://app@pg.internal:5432/shop'` },
  ],
  held: { kind: "python", prompt: "Write `missing(required, env)`: return the sorted names in `required` that are absent or empty in `env`.",
      starter: r`def missing(required, env):
    return []`,
      solution: r`def missing(required, env):
    return sorted(n for n in required if not env.get(n))`,
      tests: r`assert missing(['B', 'A', 'C'], {'A': '1', 'C': ''}) == ['B', 'C']
assert missing([], {}) == []` },
  interview: [
    { q: "The app cannot connect to the database in Compose. What do you check?",
      weak: "Reinstall Docker.",
      strong: "The host name is the service name, not localhost; both are on the same network; the database is healthy, not just started; the credentials and port match; then read both logs.",
      points: ["service name not localhost", "ready not just running", "logs and credentials"],
      followups: [["It works on the second start.", "A readiness problem: add a health check with the healthy condition and connection retries."], ["Data vanished after a rebuild.", "There was no volume, or volumes were removed."], ["Would you use Compose in production?", "For a small single server, possibly; beyond that I want rolling updates and more than one host."]] },
    { q: "What is a volume for?",
      weak: "To make containers faster.",
      strong: "To keep data outside the container filesystem so it survives when the container is replaced.",
      points: ["data outside the container", "survives replacement"] },
  ],
  checked: {"source": "Docker Compose documentation: startup order", "url": "https://docs.docker.com/compose/how-tos/startup-order/", "date": "24 December 2026"},
});
