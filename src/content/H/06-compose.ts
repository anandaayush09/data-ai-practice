import { c, r } from '../schema';
export default c({
  title: "Compose",
  depth: "working",
  understand: {
    what: "One file describing the services of an application and how they connect.",
    why: "Anyone can start the whole system with one command.",
    how: "Define services, ports, volumes, environment and health checks; services reach each other by name.",
    when: "Local development and small single-host deployments.",
    misleads: "depends_on alone waits for a container to start, not to be ready.",
  },
  practice: [
    { kind: "python", prompt: "Write `start_order(services)`: given `{name: [dependencies]}`, return names so that each comes after its dependencies (alphabetical among the ready ones). Raise `ValueError` on a cycle.", 
      starter: r`def start_order(services):
    return sorted(services)`,
      solution: r`def start_order(services):
    done, left = [], dict(services)
    while left:
        ready = sorted(n for n, deps in left.items() if all(d in done for d in deps))
        if not ready:
            raise ValueError("cycle")
        done.append(ready[0])
        del left[ready[0]]
    return done`,
      tests: r`assert start_order({"api": ["db", "redis"], "db": [], "redis": [], "worker": ["redis"]}) == ["db", "redis", "api", "worker"]
try:
    start_order({"a": ["b"], "b": ["a"]})
    raise AssertionError("no error")
except ValueError:
    pass` },
  ],
  interview: [{ q: "The app cannot connect to the database in Compose. Why?", weak: "The database is broken.",
    strong: "It is often using localhost instead of the service name, or starting before the database is ready. Use the name and a health check condition.",
    points: ["service names", "readiness"] }],
  apply: [["Developer tools", "API, worker and database locally."], ["Customer support", "App with a vector store."], ["Healthcare", "Reproducible demo stack."]],
  cards: [["How do services address each other?", "By service name."], ["What keeps data across restarts?", "A volume."]],
});
