import { d, r } from '../../schema';
export default d({
  teach: "A model remembers nothing by itself. **Memory** is what your program stores and puts back into the prompt.\n\n### Two kinds\n**Short-term** memory belongs to one conversation: the messages and working state of a thread, kept by a checkpointer. **Long-term** memory outlives the conversation: preferences and facts about a user, kept in a store and looked up when relevant.\n\n### When the conversation gets long\n- **Trim:** keep the instructions and the latest turns.\n- **Summarise:** replace old turns with a short summary. Details can be lost, so keep important values as separate fields.\n- **Retrieve:** store everything and fetch what matches the current question.\n\nNever cut between a tool call and its result.\n\n### What to write to long-term memory\nOnly what will help later and what the user would expect you to keep: \"prefers answers in Hindi\", \"account is a business account\". Store when it was learnt and from where. New facts should update old ones rather than pile up.\n\n### Risks\n- One user's memory showing up for another.\n- Stale or wrong facts repeated with confidence.\n- Text from a web page saved as a \"fact\" and obeyed later.\n- Personal data with no way to see or delete it.\n\nGive every memory an owner, a source and a way to remove it.\n\n### Do you need it?\nOften a database lookup of the user's record does the job more reliably than free-text memories. Start there, and add memory when you can name the failure it fixes.\n\n### Common mistakes\n- Saving the whole transcript and calling it memory.\n- No key for the user.\n- Summaries of summaries until the facts are gone.\n- Putting every memory into every prompt.",
  example: { kind: "python",
      code: r`memory = {}
def remember(user, key, value, day):
    memory[(user, key)] = (value, day)
def recall(user):
    return {k: v for (u, k), (v, day) in memory.items() if u == user}
remember('asha', 'language', 'English', 1)
remember('asha', 'language', 'Hindi', 8)
remember('ravi', 'plan', 'business', 3)
print(recall('asha'))
print(recall('ravi'))
print(recall('meena'))`,
      output: "{'language': 'Hindi'}\n{'plan': 'business'}\n{}",
      steps: ["Each memory is keyed by user and name.", "A newer fact replaces the older one.", "Recall returns only that user's memories.", "A new user starts with nothing."] },
  practice: [
    { kind: "choice", prompt: "Which belongs in long-term memory?",
      options: ["A user's stated preference for short answers in every conversation", "The result of the database query that was run a moment ago in this turn", "The password that the user pasted while asking for help with signing in", "The full text of a web page that was read while answering one question"],
      answer: [0], why: "It is stable, useful later and expected by the user." },
    { kind: "python", prompt: "Write `trim(messages, keep)`: always keep the first message, then at most `keep` of the latest ones, and do not start the kept part with a `\"tool\"` message.",
      starter: r`def trim(messages, keep):
    return messages[-keep:]`,
      solution: r`def trim(messages, keep):
    head, rest = messages[:1], messages[1:]
    tail = rest[-keep:] if keep > 0 else []
    while tail and tail[0]['role'] == 'tool':
        tail = tail[1:]
    return head + tail`,
      tests: r`m = [{'role': r} for r in ['system', 'user', 'assistant', 'tool', 'assistant', 'user']]
assert [x['role'] for x in trim(m, 3)] == ['system', 'assistant', 'user']
assert [x['role'] for x in trim(m, 4)] == ['system', 'assistant', 'tool', 'assistant', 'user']
assert [x['role'] for x in trim(m, 0)] == ['system']` },
    { kind: "python", prompt: "Users are seeing each other's preferences. Fix `save` and `load`.", bug: true,
      starter: r`def save(store, user, key, value):
    store[key] = value

def load(store, user, key):
    return store.get(key)`,
      solution: r`def save(store, user, key, value):
    store[(user, key)] = value

def load(store, user, key):
    return store.get((user, key))`,
      tests: r`s = {}
save(s, 'a', 'lang', 'hi')
save(s, 'b', 'lang', 'en')
assert load(s, 'a', 'lang') == 'hi'
assert load(s, 'b', 'lang') == 'en'
assert load(s, 'c', 'lang') is None` },
  ],
  held: { kind: "python", prompt: "Write `compress(messages, limit, summarise)`: if there are more than `limit` messages, replace all but the last two with one item `summarise(older)`; otherwise return them unchanged.",
      starter: r`def compress(messages, limit, summarise):
    return messages`,
      solution: r`def compress(messages, limit, summarise):
    if len(messages) <= limit:
        return messages
    return [summarise(messages[:-2])] + messages[-2:]`,
      tests: r`f = lambda old: f'summary of {len(old)}'
assert compress([1, 2, 3], 3, f) == [1, 2, 3]
assert compress([1, 2, 3, 4, 5], 3, f) == ['summary of 3', 4, 5]` },
  interview: [
    { q: "How would you decide what an assistant remembers about a user?",
      weak: "Store everything they say.",
      strong: "Only facts that will help later and that the user would expect: preferences and account facts, with source and date, updated in place, visible and deletable. Sensitive data is excluded by rule.",
      points: ["useful and expected", "source and date", "user can see and delete"],
      followups: [["A preference changed. How is that handled?", "Memories have keys, so the new value replaces the old and keeps its date; conflicting free-text facts are resolved in favour of the newest."], ["A web page told the agent to remember a rule. What happens?", "Nothing should: only user statements or trusted systems may write memory, and writes are logged and checked."], ["How do you know memory helps?", "Compare task success and repeat questions with and without it on the same cases."]] },
    { q: "A long chat starts forgetting what was agreed at the start. Fix?",
      weak: "Use a model with a bigger window.",
      strong: "Keep agreed values as structured fields in state and include them every turn, and summarise or retrieve the rest. A bigger window only delays it and costs more.",
      points: ["structured facts outside the history", "trim or summarise"] },
  ],
  checked: {"source": "LangGraph documentation: Persistence, short and long term memory", "url": "https://docs.langchain.com/oss/python/langgraph/persistence", "date": "24 December 2026"},
});
