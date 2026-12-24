import { d, r } from '../../schema';
export default d({
  teach: "Streaming sends the reply piece by piece as it is generated. The total time is about the same, but the person sees words almost at once.\n\n### What you measure\n- **Time to first token**: how long before anything appears.\n- **Time per token**: how fast it flows.\n- **Total time**: what matters when code needs the whole reply.\n\n### How it is carried\nUsually **server-sent events** over HTTP: a long response made of small events for text, tool arguments, and a final one with the stop reason and token usage.\n\n### What changes in your design\n- Errors can arrive **after** part of the answer was shown. Decide what the screen does then.\n- You cannot validate or filter the whole reply before the first words appear. If it must be checked first, buffer it, or check sentence by sentence.\n- Partial JSON cannot be parsed; accumulate tool arguments until the block ends.\n- The user may leave; **cancel** the request so you stop paying.\n- Proxies and load balancers may buffer the stream or cut idle connections.\n\n### When not to stream\nBackground jobs, short classifications and anything consumed only by code. For very long generations streaming still helps, because it avoids request timeouts.\n\nTest on a slow network and with the connection cut halfway. These are the cases that a demonstration on a fast laptop never shows and that real users on phones meet every day.\n\n### Common mistakes\n- Assuming one chunk is one word or one line.\n- Losing the usage and stop reason at the end.\n- Saving a half answer as if it were complete.\n- Updating the screen on every token and making it stutter.",
  example: { kind: "python",
      code: r`chunks = ['Hel', 'lo there.\nThe ord', 'er has ship', 'ped.\n']
buffer = ''
for i, c in enumerate(chunks, 1):
    buffer += c
    while '\n' in buffer:
        line, buffer = buffer.split('\n', 1)
        print(f'after chunk {i}: {line}')
print('left over:', repr(buffer))`,
      output: "after chunk 2: Hello there.\nafter chunk 4: The order has shipped.\nleft over: ''",
      steps: ["Chunks arrive cut in the middle of words.", "They are added to a buffer.", "A line is handed on only when its end has arrived.", "Nothing is left over, so the reply was complete."] },
  practice: [
    { kind: "choice", prompt: "What does streaming improve most?",
      options: ["The wait before the first words are seen", "The total time to generate the whole reply", "The price paid for each of the output tokens", "The accuracy of the answer that is produced"],
      answer: [0], why: "Generation speed is the same; you just see it earlier." },
    { kind: "python", prompt: "Write `join_events(events)`: from `(type, data)` pairs return `(text, stop_reason)`, taking text from `\"text\"` events and the reason from `\"stop\"`, or None.",
      starter: r`def join_events(events):
    return '', None`,
      solution: r`def join_events(events):
    text, stop = '', None
    for kind, data in events:
        if kind == 'text':
            text += data
        elif kind == 'stop':
            stop = data
    return text, stop`,
      tests: r`assert join_events([('text', 'Hi '), ('ping', ''), ('text', 'you'), ('stop', 'end')]) == ('Hi you', 'end')
assert join_events([('text', 'Hi')]) == ('Hi', None)` },
    { kind: "python", prompt: "This saves a reply even when the stream broke. Return the text only if the stop reason is `\"end\"`, otherwise None.", bug: true,
      starter: r`def to_save(text, stop):
    return text`,
      solution: r`def to_save(text, stop):
    return text if stop == 'end' else None`,
      tests: r`assert to_save('done', 'end') == 'done'
assert to_save('half', None) is None
assert to_save('cut', 'max_tokens') is None` },
  ],
  held: { kind: "python", prompt: "Write a generator `sentences(chunks)` that yields each sentence ending in `.` as soon as it is complete, stripped; yield any remainder at the end.",
      starter: r`def sentences(chunks):
    yield from chunks`,
      solution: r`def sentences(chunks):
    buf = ''
    for c in chunks:
        buf += c
        while '.' in buf:
            s, buf = buf.split('.', 1)
            yield s.strip() + '.'
    if buf.strip():
        yield buf.strip()`,
      tests: r`assert list(sentences(['One. Tw', 'o. Thr', 'ee'])) == ['One.', 'Two.', 'Three']
assert list(sentences([])) == []` },
  interview: [
    { q: "Users complain that the assistant feels slow. What do you look at?",
      weak: "Buy a faster model.",
      strong: "Measure time to first token and total time separately, then check prompt length, retrieval and tool steps before generation, streaming through every layer, model choice and caching.",
      points: ["first token versus total", "steps before generation", "streaming end to end"],
      followups: [["Streaming is on but text arrives all at once.", "Something buffers it: a proxy, compression or the server framework."], ["Most time is before the model is called.", "Run retrieval and tools in parallel, cache them and show progress."], ["A safety check needs the full reply.", "Check in pieces, or accept the delay and show a progress indicator."]] },
    { q: "How do you handle an error halfway through a stream?",
      weak: "Ignore it.",
      strong: "Mark the reply as incomplete on screen, do not store it as final, and offer a retry, taking care not to repeat actions already taken.",
      points: ["mark incomplete", "safe retry"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, AI Engineering Architecture and User Feedback", "date": "24 December 2026"},
});
