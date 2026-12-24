import { d, r } from '../../schema';
export default d({
  teach: "Programs need data, not prose. Structured output means getting a reply that matches a schema your code can rely on.\n\n### Levels of guarantee\n1. **Ask** for JSON and parse it. It usually works and sometimes does not.\n2. **JSON mode** promises valid JSON, not the right fields.\n3. **Schema-constrained output** or strict tool parameters restrict generation to your schema, where the provider supports it.\n\nSupport and the schema features allowed differ between providers, so read the documentation.\n\n### Valid is not correct\nA reply can match the schema and contain a wrong or invented value. Validate with a library such as Pydantic, then check meaning: does the order id exist, do the lines add to the total?\n\n### Design the schema\nUse clear field names and descriptions, enums for fixed choices, and allow null or \"unknown\" when the text may not say. Without that option the model is pushed to make something up. Put a reasoning field before the answer if you want it to think first.\n\n### Handle failure\nCheck why generation stopped; a truncated reply is broken JSON. Retry a small number of times, sending back the validation error. Then fail to a safe path rather than loop.\n\nVersion the schema along with the code that reads it. When a field is renamed or added, old stored replies and old prompts will still use the previous shape, so change the reader first and accept both forms for a while.\n\n### Common mistakes\n- Parsing with string slicing.\n- Required fields for information that may be absent.\n- Trusting types: numbers arriving as text.\n- Retrying forever.",
  example: { kind: "python",
      code: r`import json
def check(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return 'not JSON'
    if set(data) != {'order_id', 'reason'}:
        return 'wrong fields'
    if data['reason'] not in ('late', 'damaged', 'unknown'):
        return 'bad reason'
    return 'ok'
for reply in ['{"order_id": 7, "reason": "late"}', 'Sure! {"order_id": 7}', '{"order_id": 7, "reason": "annoyed"}', '{"order_id": 7, "reas']:
    print(check(reply), '|', reply)`,
      output: "ok | {\"order_id\": 7, \"reason\": \"late\"}\nnot JSON | Sure! {\"order_id\": 7}\nbad reason | {\"order_id\": 7, \"reason\": \"annoyed\"}\nnot JSON | {\"order_id\": 7, \"reas",
      steps: ["Four replies a model might send.", "Text around the JSON and a cut-off reply both fail to parse.", "A value outside the allowed list is caught although the JSON is valid.", "Only the first one can be used."] },
  practice: [
    { kind: "choice", prompt: "A reply matches your schema exactly. What can you still not assume?",
      options: ["That the values in the fields are true", "That every required field is present", "That the numbers are of numeric type", "That the text parses as JSON at all"],
      answer: [0], why: "The schema constrains shape, not truth." },
    { kind: "python", prompt: "Write `parse_amount(value)`: accept a number or a string such as `\"1,200.50\"` and return a float, or None.",
      starter: r`def parse_amount(value):
    return value`,
      solution: r`def parse_amount(value):
    if isinstance(value, bool):
        return None
    try:
        return float(str(value).replace(',', ''))
    except ValueError:
        return None`,
      tests: r`assert parse_amount('1,200.50') == 1200.5
assert parse_amount(7) == 7.0
assert parse_amount('about ten') is None
assert parse_amount(None) is None
assert parse_amount(True) is None` },
    { kind: "python", prompt: "This accepts any invoice that parses. Also require the line amounts to add up to `total`.", bug: true,
      starter: r`def valid(inv):
    return 'lines' in inv and 'total' in inv`,
      solution: r`def valid(inv):
    return 'lines' in inv and 'total' in inv and abs(sum(inv['lines']) - inv['total']) < 0.01`,
      tests: r`assert valid({'lines': [10, 20.5], 'total': 30.5})
assert not valid({'lines': [10, 20], 'total': 40})
assert not valid({'total': 1})` },
  ],
  held: { kind: "python", prompt: "Write `extract_json(text)`: parse from the first `{` to the last `}`, returning None if that fails.",
      starter: r`import json

def extract_json(text):
    return json.loads(text)`,
      solution: r`import json

def extract_json(text):
    a, b = text.find('{'), text.rfind('}')
    if a < 0 or b < a:
        return None
    try:
        return json.loads(text[a:b + 1])
    except json.JSONDecodeError:
        return None`,
      tests: r`assert extract_json('Here: {"a": 1} done') == {'a': 1}
assert extract_json('no json') is None
assert extract_json('{broken}') is None` },
  interview: [
    { q: "The model sometimes returns a field that does not exist in your database. How do you deal with it?",
      weak: "Tell it in the prompt to be accurate.",
      strong: "Constrain the choices with an enum or supply the valid ids, validate against the database, send the error back for one retry, and fall back to a person or a safe default. Track how often it happens.",
      points: ["constrain", "validate against truth", "safe fallback"],
      followups: [["The list of valid values is huge.", "Retrieve the likely candidates first and let the model choose among them."], ["Retries double latency.", "Make the first attempt more reliable and retry only on validation failure."], ["Where should validation live?", "In code at the boundary, never only in the prompt."]] },
    { q: "Function calling or JSON mode for extraction?",
      weak: "There is no difference.",
      strong: "Both can work. A tool or schema with strict mode gives field-level guarantees where supported; plain JSON mode only promises valid JSON.",
      points: ["shape guarantee", "still validate"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 2, Understanding Foundation Models: structured outputs", "date": "24 December 2026"},
});
