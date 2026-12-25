import { d, r } from '../../schema';
export default d({
  teach: "This lesson is about the last step of analysis: saying what to do. Many candidates describe findings beautifully and stop there.\n\n### The shape of a recommendation\n- **Action**: a verb and an object. \"Move the delivery fee onto the product page.\"\n- **Owner**: who does it.\n- **Expected effect**: which number, by roughly how much, and how you estimated it.\n- **Cost and risk**: what it takes and what could go wrong.\n- **Check**: when and how we will know, and what would make us reverse it.\n\n### From finding to action\n\"Wishlist users buy twice as much\" is a finding, and probably reflects keen shoppers. The honest recommendation is a test: prompt a random half to use the wishlist and compare.\n\n### Sizing\nEffect = people affected x change in rate x value. Show the assumptions and give a low and a high case. A rough, open estimate beats false precision.\n\n### Options\nOffer one recommendation, mention the main alternative and why you did not choose it. \"Do nothing\" deserves a line: what it costs to wait.\n\n### Confidence\nMatch the strength of your words to the strength of the evidence: \"shows\", \"suggests\", \"we do not yet know\". Say what would change your mind.\n\nState when you will look again. A recommendation without a date for review tends to stay in place long after the reason for it has gone.\n\n### Know the audience\nLead with the action and the reason. Keep method for those who ask.\n\n### Common mistakes\n\"Improve the user experience\", five recommendations of equal weight, no owner, and claiming causes from a correlation.",
  example: { kind: "sheet", data: [["", "low", "high"], ["visitors to checkout", "20000", "20000"], ["change in completion", "0.01", "0.03"], ["margin per order", "150", "150"], ["extra margin per month", "", ""]],
      code: r`B5: =B2*B3*B4
C5: =C2*C3*C4`,
      output: "B5: 30000\nC5: 90000",
      steps: ["The estimate multiplies people affected, change in rate and value of each.", "Low and high cases show the range rather than one confident figure.", "Every assumption is a visible cell that a reader can challenge.", "Even the low case can be compared with the cost of the change."] },
  practice: [
    { kind: "choice", prompt: "Which is the best recommendation?",
      options: ["Show the delivery fee on the product page to all users in an A/B test for two weeks; the product team owns it; success is checkout completion", "Improve the whole checkout experience over the coming quarter, with several teams sharing the work and reviewing progress whenever they can meet", "Customers dislike fees", "Look into the data more"],
      answer: [0], why: "It names the action, the method, the owner and the measure." },
    { kind: "sheet", prompt: "Sizing: 5,000 users a month, rate rising by 0.02, value 600 per conversion. Put monthly value in B4 and yearly in B5.", data: [["users", "5000"], ["rate change", "0.02"], ["value", "600"], ["monthly", ""], ["yearly", ""]], answers: {"B4": {"solution": "=B1*B2*B3", "expect": "60000"}, "B5": {"solution": "=B4*12", "expect": "720000"}} },
    { kind: "choice", prompt: "\"Customers who use the wishlist buy twice as much, so we should force everyone to use it.\" The flaw is:",
      options: ["Keen buyers may choose the wishlist; the link does not show it causes purchases", "The sample of wishlist users is too large for the comparison to be meaningful", "Twice is not enough", "Wishlists cannot be measured"],
      answer: [0], why: "Selection explains the gap just as well. Test by prompting a random group." },
  ],
  held: { kind: "python", prompt: "Write `priority(ideas)`: each is `(name, value, confidence, effort)`. Sort names by `value * confidence / effort`, highest first.",
      starter: r`def priority(ideas):
    return [n for n, *_ in ideas]`,
      solution: r`def priority(ideas):
    return [i[0] for i in sorted(ideas, key=lambda i: -i[1] * i[2] / i[3])]`,
      tests: r`assert priority([('a', 100, 0.5, 10), ('b', 40, 0.9, 2), ('c', 500, 0.1, 20)]) == ['b', 'a', 'c']` },
  interview: [
    { q: "Tell me how you present a finding to a manager.",
      weak: "I show all my charts in order.",
      strong: "I start with what I recommend and the one number behind it, then two or three supporting facts, the risk and my confidence, and the decision I need from them. The method is in an appendix.",
      points: ["answer first", "evidence and risk", "clear ask"],
      followups: [["They disagree with your recommendation.", "Ask which assumption they doubt, show what changes if they are right, and agree a test if it matters."], ["The data is inconclusive.", "Say so, give the options with their risks, and recommend the cheapest way to learn more."], ["They ask for a number you do not have.", "Give a range with how I got it, or say when I will have it."]] },
    { q: "How do you prioritise several recommendations?",
      weak: "By what is interesting.",
      strong: "By expected value, confidence in the evidence, effort and reversibility, stated openly so others can challenge the scores.",
      points: ["value and effort", "confidence"] },
  ],
  checked: {"source": "Google Technical Writing: Documents", "url": "https://developers.google.com/tech-writing/one/documents", "date": "24 December 2026"},
});
