import { d, r } from '../../schema';
export default d({
  teach: "A memo lets a busy person decide without a meeting. Write so that someone who stops after two lines still knows what you want.\n\n### Structure\n1. **Title**: the finding, not the topic. \"Android checkout crashes cut orders 8%\", not \"Order analysis\".\n2. **First lines**: your recommendation and the decision needed, with a date.\n3. **Three facts** that support it, each with a number and a comparison.\n4. **Risks and what you do not know.**\n5. **Next step** with an owner.\nMethod and extra charts go at the end.\n\n### Numbers that mean something\n\"Orders fell 8%, from 1,250 to 1,150 a week\" beats \"orders fell significantly\". Give the baseline, the period and the unit. Round.\n\n### Plain sentences\nShort sentences, active voice, one idea each. Say who does what. Define a term once and keep using the same word for it. Cut \"it is worth noting that\".\n\n### One chart\nIf one picture makes the point, include it, with a title that states the point and labelled axes starting where they should.\n\n### Before sending\nRead only the title and first lines: is that enough? Check every number against its source. Remove what the reader cannot act on.\n\nPut the date and your name on it, and link the query or notebook, so that the figures can be reproduced months later.\n\n### In interviews\nTake-home tasks are usually judged more on the write-up than the model. A clear page with honest limits wins over a long notebook.\n\n### Common mistakes\nTelling the story in the order you worked, hedging every sentence, and ending without saying what should happen.",
  example: { kind: "text",
      code: "Write up: weekly orders fell 8%, only on Android, since the Tuesday release; checkout crashes rose at the same time.",
      output: "Title: Roll back the Android release: checkout crashes are costing about 100 orders a week.\n\nDecision needed today: approve rollback to the previous version (mobile lead).\n\n- Orders fell 8% (1,250 to 1,150 a week) since Tuesday; iOS is unchanged.\n- Android checkout crashes rose from 0.3% to 4.1% of sessions on the same day.\n- The drop is confined to the new version.\n\nRisk: rollback also removes the new address form. Not yet known: whether lost orders are recovered later.\n\nNext: mobile team fixes and retests; I report orders on Friday.",
      steps: ["The title states the finding and the action.", "The decision and its owner come before the evidence.", "Each fact has a number and a comparison.", "Risk and unknowns are short and specific, and the next check has a date."] },
  practice: [
    { kind: "choice", prompt: "Which title is best?",
      options: ["Refunds doubled in Pune after the courier change", "Refund analysis", "Some interesting findings from the refunds data", "Data pull, March"],
      answer: [0], why: "It tells the reader the finding before they open it." },
    { kind: "choice", prompt: "Which sentence is clearest?",
      options: ["Returns rose from 4% to 6% of orders in March.", "There was a notable increase observed in the returns metric.", "It is worth noting that returns have significantly trended upwards.", "Returns: up (see chart)."],
      answer: [0], why: "It gives the measure, both values and the period." },
    { kind: "choice", prompt: "A memo opens with three paragraphs describing the SQL used. What should change?",
      options: ["Move the recommendation to the top and the method to the end", "Add more detail about the SQL so that readers can trust it", "Use a smaller font", "Remove all numbers"],
      answer: [0], why: "Readers need the decision first." },
  ],
  held: { kind: "python", prompt: "Write `headline(metric, before, after)` returning text like `\"Orders fell 8.0% (1250 to 1150)\"`, using \"rose\" for an increase.",
      starter: r`def headline(metric, before, after):
    return metric`,
      solution: r`def headline(metric, before, after):
    change = (after - before) / before * 100
    verb = 'rose' if change > 0 else 'fell'
    return f'{metric} {verb} {abs(change):.1f}% ({before} to {after})'`,
      tests: r`assert headline('Orders', 1250, 1150) == 'Orders fell 8.0% (1250 to 1150)'
assert headline('Refunds', 40, 50) == 'Refunds rose 25.0% (40 to 50)'` },
  interview: [
    { q: "How do you write up an analysis?",
      weak: "I explain every step I took.",
      strong: "Finding and recommendation first, then the few facts that support it with numbers and comparisons, what is uncertain, and the next step with an owner. Method goes to an appendix.",
      points: ["answer first", "numbers with comparisons", "next step"],
      followups: [["The reader is technical.", "The same order; the appendix is longer and linked."], ["Your result is that nothing changed.", "Say that plainly, say how large a change you could have detected, and what to do."], ["How do you check it is clear?", "Ask someone outside the work to tell me the point after reading the first lines."]] },
    { q: "What goes in an executive summary?",
      weak: "A summary of each section.",
      strong: "The decision, the recommendation, the key number and the main risk, readable on its own.",
      points: ["stands alone", "decision focused"] },
  ],
  checked: {"source": "Google Technical Writing: Documents; UK Government Analysis Function: Writing about statistics", "url": "https://developers.google.com/tech-writing/one/documents", "date": "24 December 2026"},
});
