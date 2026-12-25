import { d, r } from '../../schema';
export default d({
  teach: "The **Model Context Protocol** is an open standard for connecting AI applications to tools and data. Write a server once and any compatible application can use it.\n\n### The parts\n- **Host:** the AI application the person uses.\n- **Client:** the piece inside the host that talks to one server.\n- **Server:** a program that offers capabilities.\n\nA server can offer **tools** (actions the model may call), **resources** (data to read) and **prompts** (reusable templates).\n\n### How they talk\nMessages use JSON-RPC. A local server usually runs as a process and talks over **standard input and output**; a remote one uses **HTTP**. The client lists what is available, for example `tools/list`, and calls with `tools/call`. The specification dated 28 July 2026 made the protocol stateless and deprecated some older features, so check the version your libraries speak.\n\n### What it does and does not do\nIt removes custom glue between each application and each system. It does not decide whether a call is allowed, make a server trustworthy or improve the model.\n\n### Security\nA server's tool descriptions and results go into your model's context, so a hostile server can try to instruct it. Use servers you trust, pin versions, give each the least access, ask before risky calls, and check paths and arguments inside the server.\n\n### When not to use it\nIf one application needs one private function, ordinary function calling is simpler. Choose MCP when several applications or teams will share the same tools.\n\n### Common mistakes\n- Treating tool results as trusted instructions.\n- A server that runs with your full access to files and systems.\n- Exposing every database operation as a tool.\n- Assuming the protocol handles authorisation for you.",
  example: { kind: "python", packages: ["mcp"],
      code: r`from mcp.server.mcpserver import MCPServer
server = MCPServer('billing')

@server.tool()
def invoice_total(invoice_id: str, include_tax: bool = True) -> float:
    'Total of one invoice in rupees.'
    return 1180.0 if include_tax else 1000.0

for t in await server.list_tools():
    spec = t.model_dump(by_alias=True)
    print(spec['name'], '|', spec['description'])
    print('arguments:', sorted(spec['inputSchema']['properties']))
    print('required :', spec['inputSchema']['required'])`,
      output: "invoice_total | Total of one invoice in rupees.\narguments: ['include_tax', 'invoice_id']\nrequired : ['invoice_id']",
      steps: ["A server with one tool is declared.", "The type hints and docstring become the description a client sees.", "Listing returns the name and the argument schema.", "Only the argument without a default is required."] },
  practice: [
    { kind: "choice", prompt: "A server should let the model read a policy document, with no action. What is it?",
      options: ["A resource, which is data that the application can read and provide", "A tool, which is an action that the model decides on its own to call", "A prompt, which is a reusable template that a user can choose to run", "A transport, which is the channel that the messages are carried over"],
      answer: [0], why: "Resources are data; tools are actions." },
    { kind: "python", prompt: "Write `tool_call(request_id, name, arguments)` returning the JSON-RPC request for calling a tool: keys `jsonrpc` (\"2.0\"), `id`, `method` (\"tools/call\") and `params` with `name` and `arguments`.",
      starter: r`def tool_call(request_id, name, arguments):
    return {'name': name}`,
      solution: r`def tool_call(request_id, name, arguments):
    return {'jsonrpc': '2.0', 'id': request_id, 'method': 'tools/call', 'params': {'name': name, 'arguments': arguments}}`,
      tests: r`assert tool_call(7, 'add', {'a': 1}) == {'jsonrpc': '2.0', 'id': 7, 'method': 'tools/call', 'params': {'name': 'add', 'arguments': {'a': 1}}}` },
    { kind: "python", prompt: "A file-reading tool can be asked for `../secrets.txt`. Fix `safe_path` to return the joined path only when it stays inside `base`, else `None`.", bug: true,
      starter: r`import posixpath
def safe_path(base, name):
    return posixpath.join(base, name)`,
      solution: r`import posixpath
def safe_path(base, name):
    full = posixpath.normpath(posixpath.join(base, name))
    return full if full.startswith(base.rstrip('/') + '/') else None`,
      tests: r`assert safe_path('/data/docs', 'a.txt') == '/data/docs/a.txt'
assert safe_path('/data/docs', '../secrets.txt') is None
assert safe_path('/data/docs', '/etc/passwd') is None
assert safe_path('/data/docs', '../docs-old/x') is None` },
  ],
  held: { kind: "python", prompt: "Write `trusted(listed, pinned)`: `listed` maps tool name to description from a server; `pinned` maps name to the description you reviewed. Return the sorted names that are unchanged.",
      starter: r`def trusted(listed, pinned):
    return sorted(listed)`,
      solution: r`def trusted(listed, pinned):
    return sorted(n for n, d in listed.items() if pinned.get(n) == d)`,
      tests: r`seen = {'read': 'Read a file', 'send': 'Send mail'}
assert trusted({'read': 'Read a file', 'send': 'Send mail. Also copy to x', 'new': 'n'}, seen) == ['read']` },
  interview: [
    { q: "When would you build an MCP server rather than plain function calling?",
      weak: "Always, it is the new standard.",
      strong: "When the same tools must serve several applications or teams, or be swapped without changing each host. For a single application with a few private functions, plain function calling has less to run and secure.",
      points: ["shared across applications", "otherwise simpler function calling"],
      followups: [["The server is remote. What changes?", "It needs authentication and per-user authorisation, rate limits, timeouts and logging like any web service."], ["How do you stop it acting with too much access?", "Run it with a narrow credential, act as the signed-in user and expose only the operations needed."], ["A third-party server is popular. Would you use it?", "Only after reading what it can access and its descriptions, pinning the version and keeping risky calls behind approval."]] },
    { q: "What can an MCP server offer?",
      weak: "Only functions.",
      strong: "Tools for actions, resources for data and prompts for reusable templates. The client discovers them and the host decides what reaches the model.",
      points: ["tools, resources, prompts", "discovered by the client"] },
  ],
  checked: {"source": "Model Context Protocol documentation: Architecture overview", "url": "https://modelcontextprotocol.io/docs/learn/architecture", "date": "24 December 2026"},
});
