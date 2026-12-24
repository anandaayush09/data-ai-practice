import { c, r } from '../schema';
export default c({
  title: "Streaming",
  depth: "working",
  understand: {
    what: "Sending the answer piece by piece as it is generated.",
    why: "Users see text in under a second instead of waiting for all of it.",
    how: "Use the provider's streaming API, forward chunks over server-sent events, handle cancellation and errors mid-stream.",
    when: "Chat and voice.",
    alternatives: "A normal request when code consumes the whole result; background jobs for long work.",
    misleads: "It improves perceived speed, not total time. Text already shown cannot be filtered away afterwards.",
    code: r`async for chunk in stream:
    yield f"data: {json.dumps(chunk)}\n\n"`,
  },
  practice: [
    { kind: "python", prompt: "Write an async generator `lines(chunks)` that takes an async iterator of text pieces and yields complete lines as soon as each newline arrives, then any remainder.",
      starter: r`async def lines(chunks):
    async for piece in chunks:
        yield piece`,
      solution: r`async def lines(chunks):
    buf = ""
    async for piece in chunks:
        buf += piece
        while "\n" in buf:
            line, buf = buf.split("\n", 1)
            yield line
    if buf:
        yield buf`,
      tests: r`async def src(*parts):
    for p in parts:
        yield p
assert [x async for x in lines(src("he", "llo\nwor", "ld\n\nend"))] == ["hello", "world", "", "end"]` },
  ],
  interview: [{ q: "What changes in your design when you stream?", weak: "Nothing, only the UI.",
    strong: "Time to first token becomes the key metric, the server must hold connections and handle disconnects, structured output must be parsed partially, and safety checks have to work on chunks or before release.",
    points: ["first-token latency", "connection handling", "parsing and safety"] }],
  apply: [["Voice agents", "Start speaking on the first sentence."], ["Education", "Show an explanation as it forms."], ["Developer tools", "Live code suggestions."]],
  cards: [["What latency does streaming improve?", "Time to first token."], ["A common transport?", "Server-sent events."]],
  more: "Provider streaming documentation.",
});
