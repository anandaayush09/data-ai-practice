import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Model Context Protocol (MCP)",
  depth: "working",
  understand: {
    what: "An open protocol by which an application connects a model to servers offering tools, resources and prompts.",
    why: "One server works with many clients, instead of custom glue for each pair.",
    how: "A server declares tools with schemas. The client lists them, gives them to the model and forwards calls. Transports are local standard input and output, or HTTP.",
    when: "Sharing tools across applications or teams.",
    alternatives: "Plain function calling is enough for tools private to one application.",
    misleads: "A third-party server's tool descriptions and results are untrusted input that can try to instruct your model.",
    code: r`from mcp.server.mcpserver import MCPServer

server = MCPServer("orders")

@server.tool()
def order_status(order_id: str) -> str:
    """Look up the status of one order."""
    return "shipped"`,
  },
  practice: [{ kind: "python", packages: ["mcp"], prompt: "Create an `MCPServer` named `server` with a tool `add_tax(amount: float, rate: float = 0.18) -> float` returning the amount with tax, with a helpful docstring.",
    starter: r`from mcp.server.mcpserver import MCPServer

server = MCPServer("billing")`,
    solution: r`from mcp.server.mcpserver import MCPServer

server = MCPServer("billing")

@server.tool()
def add_tax(amount: float, rate: float = 0.18) -> float:
    """Add tax to an amount. rate is a fraction, 0.18 means 18%."""
    return round(amount * (1 + rate), 2)`,
    tests: r`tools = await server.list_tools()
assert [t.name for t in tools] == ["add_tax"]
spec = tools[0].model_dump(by_alias=True)
assert spec["description"], "describe the tool"
assert spec["inputSchema"]["required"] == ["amount"]
assert add_tax(100) == 118.0` }],
  interview: [{ q: "What problem does MCP solve?", weak: "It makes the model smarter.",
    strong: "It standardises how applications expose tools and data to models, so M applications and N systems need M plus N integrations, not M times N. It does not remove the need for authentication, permissions or care about untrusted content.",
    points: ["standard interface", "M plus N", "tools, resources, prompts", "security still needed"] }],
  apply: [["Developer tools", "An editor using a database server."], ["Company knowledge search", "One document server used by several assistants."], ["Logistics", "A tracking system exposed once to all teams."]],
  cards: [["What can an MCP server offer?", "Tools, resources and prompts."], ["Is MCP output trusted?", "No, treat it as untrusted input."]],
  more: "modelcontextprotocol.io documentation.",
});
