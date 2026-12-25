import { d, r } from '../../schema';
export default d({
  teach: "**ReAct** means reason and act: the model decides what to do, your code does it, the model reads what happened, and the loop repeats until it answers.\n\n### One turn\n1. Send the model the conversation and the list of tools.\n2. It returns either an answer or one or more **tool calls**: a name, arguments and an id.\n3. **Your code** runs the tool. The model never executes anything itself.\n4. Append the model's message, then one result for each call, matched by id.\n5. Call the model again.\n\n### The history is the memory\nThe model remembers nothing between calls. If you leave out its tool call, or a result, it may repeat the step, and most APIs reject a call with no matching result.\n\n### Errors are results\nAn unknown tool, bad arguments or a failed request should come back as a result the model can read: \"no order with id 7; ask the user to check the number\". Raising an exception ends the run and loses the chance to recover.\n\n### Keep control in code\nSet a maximum number of turns, detect repeated identical calls, limit result size and ask for approval before risky tools. These belong in the loop, not in the prompt, because a prompt is a request and code is a rule.\n\n### Why write it once by hand\nFrameworks wrap this loop. If you have written it, you can explain what the framework does, and find the fault when it loops.\n\n### Common mistakes\n- Saying the model calls the API.\n- Answering only the first of several tool calls.\n- Returning huge raw results that fill the context.\n- Having no exit except the model deciding to stop.",
  example: { kind: "python",
      code: r`script = [{'tool': 'price', 'args': 'pen'}, {'tool': 'price', 'args': 'ink'}, {'answer': 'Total is 70'}]
prices = {'pen': 20, 'ink': 50}
history = [('user', 'Cost of a pen and ink?')]
for turn, step in enumerate(script, 1):
    if 'answer' in step:
        print(turn, 'answer:', step['answer'])
        break
    result = prices[step['args']]
    history += [('call', step), ('result', result)]
    print(turn, 'call:', step['tool'], step['args'], '->', result)
print('messages:', len(history))`,
      output: "1 call: price pen -> 20\n2 call: price ink -> 50\n3 answer: Total is 70\nmessages: 5",
      steps: ["A list stands in for what the model would reply each turn.", "Each tool call is run by our code.", "The call and its result are both added to the history.", "The loop ends when an answer arrives instead of a call."] },
  practice: [
    { kind: "choice", prompt: "In a tool-using loop, what runs the tool?",
      options: ["Your application code, using the name and arguments the model returned", "The model itself, which holds a live connection to each of the services", "The model provider, which runs any function that you have described to it", "The framework prompt, which turns the description into runnable code"],
      answer: [0], why: "The model only asks. Your code decides and executes." },
    { kind: "python", prompt: "Write `observe(call, tools)`: `call` is `{\"name\":..., \"args\": {...}}`. Return the tool result as a string; for an unknown tool return `\"error: unknown tool NAME\"`; if it raises, return `\"error: MESSAGE\"`.",
      starter: r`def observe(call, tools):
    return str(tools[call['name']](**call['args']))`,
      solution: r`def observe(call, tools):
    fn = tools.get(call['name'])
    if fn is None:
        return f"error: unknown tool {call['name']}"
    try:
        return str(fn(**call['args']))
    except Exception as e:
        return f'error: {e}'`,
      tests: r`def lookup(order):
    if order != 1:
        raise ValueError('no such order')
    return 'shipped'
t = {'lookup': lookup}
assert observe({'name': 'lookup', 'args': {'order': 1}}, t) == 'shipped'
assert observe({'name': 'lookup', 'args': {'order': 2}}, t) == 'error: no such order'
assert observe({'name': 'pay', 'args': {}}, t) == 'error: unknown tool pay'` },
    { kind: "python", prompt: "When the model asks for two tools at once, only the first is answered and the next request is rejected. Fix `answer_calls`.", bug: true,
      starter: r`def answer_calls(calls, tools):
    c = calls[0]
    return [{'id': c['id'], 'content': str(tools[c['name']]())}]`,
      solution: r`def answer_calls(calls, tools):
    return [{'id': c['id'], 'content': str(tools[c['name']]())} for c in calls]`,
      tests: r`t = {'a': lambda: 1, 'b': lambda: 2}
out = answer_calls([{'id': 'x', 'name': 'a'}, {'id': 'y', 'name': 'b'}], t)
assert out == [{'id': 'x', 'content': '1'}, {'id': 'y', 'content': '2'}]
assert answer_calls([], t) == []` },
  ],
  held: { kind: "python", prompt: "Write `pending(messages)`: messages are dicts; an assistant message may hold `\"calls\": [ids]` and a tool message holds `\"id\"`. Return the call ids that have no result yet, in order.",
      starter: r`def pending(messages):
    return []`,
      solution: r`def pending(messages):
    done = {m['id'] for m in messages if m['role'] == 'tool'}
    return [i for m in messages if m['role'] == 'assistant' for i in m.get('calls', []) if i not in done]`,
      tests: r`m = [{'role': 'user'}, {'role': 'assistant', 'calls': ['a', 'b']}, {'role': 'tool', 'id': 'b'}]
assert pending(m) == ['a']
assert pending(m + [{'role': 'tool', 'id': 'a'}]) == []` },
  interview: [
    { q: "An agent keeps making the same search again and again. Why, and what do you do?",
      weak: "Lower the temperature.",
      strong: "Check the history: the result may be missing, truncated or unhelpful, so the model has nothing new to act on. Fix what is returned, say clearly when nothing was found, and stop repeated calls in code.",
      points: ["inspect what it received", "useful empty and error results", "loop detection in code"],
      followups: [["The result is there but says only \"[]\".", "Return a sentence that explains it: no matches for these words, try fewer terms or ask the user."], ["It still repeats with slightly different words.", "Count calls per tool and set a budget; after it, make the model answer with what it has or say it could not find it."], ["How would you test this?", "Replay the recorded trace as a test case with a fixed tool that returns empty, and assert the run ends."]] },
    { q: "Why must the model's tool call stay in the message history?",
      weak: "For logging.",
      strong: "The model is stateless. The call and its matching result are how it knows what it asked and what came back; without them it cannot continue and the API may reject the request.",
      points: ["model is stateless", "result matched by call id"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, Agents", "date": "24 December 2026"},
});
