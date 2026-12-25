import { d, r } from '../../schema';
export default d({
  teach: "These questions are practical. Handle them calmly, with numbers you prepared before the call.\n\n### Before the call\nFind what the role pays at your level and in that city, from at least two sources with dates, such as adverts that state pay and people in similar roles. Decide three figures: what you hope for, what is fair and the lowest you would accept. Separate fixed pay from variable pay, bonus, equity and benefits.\n\n### When asked early\nYou may ask what range is budgeted: \"Could you share the range for this role?\" If they need a number, give a researched range whose bottom you would happily accept, and say you want to understand the whole package.\n\n### Notice period\nState it exactly, from your contract or college dates. Say whether it can be shortened only if that is true. A promise you cannot keep damages you before you start.\n\n### Current salary\nYou may be asked. Be truthful if you answer, since it can be verified. You can give the figure and then the value you are seeking, with your reason.\n\n### Negotiating an offer\nThank them, ask for it in writing and ask for a short time to consider. Make one clear request with a reason. Listen. If pay cannot move, ask about review date, joining date, learning budget or role scope. Know when to accept.\n\n### Never\nInvent a competing offer. Accept on the call if you are unsure. Negotiate in an annoyed tone. Rules differ between places, so check your own contract and offer letter.",
  example: { kind: "python",
      code: r`offer = {'fixed': 900_000, 'variable': 150_000, 'joining bonus': 50_000}
variable_paid = 0.6                     # assume only part of variable pay arrives

headline = sum(offer.values())
likely_year_1 = offer['fixed'] + offer['variable'] * variable_paid + offer['joining bonus']
likely_year_2 = offer['fixed'] + offer['variable'] * variable_paid
print('headline:', headline)
print('likely year 1:', round(likely_year_1))
print('likely year 2:', round(likely_year_2))`,
      output: "headline: 1100000\nlikely year 1: 1040000\nlikely year 2: 990000",
      steps: ["The invented offer is advertised as 11 lakh.", "If only 60 percent of variable pay arrives, the first year is lower than the headline.", "The joining bonus does not repeat, so the second year is lower again.", "Compare offers on fixed pay and likely pay, not on the headline."] },
  practice: [
    { kind: "python", prompt: "Write `likely(fixed, variable, paid_fraction)` returning the likely yearly pay as a whole number.",
      starter: r`def likely(fixed, variable, paid_fraction):
    return fixed + variable`,
      solution: r`def likely(fixed, variable, paid_fraction):
    return round(fixed + variable * paid_fraction)`,
      tests: r`assert likely(900000, 150000, 0.6) == 990000, likely(900000, 150000, 0.6)
assert likely(1000000, 0, 0.5) == 1000000` },
    { kind: "case", prompt: "Write your own answers before the next call.", steps: [{"ask": "Your range and its sources?", "model": "Two or more sources with dates, for this role, level and city."}, {"ask": "Your notice or joining date, exactly?", "model": "From your contract or college calendar."}, {"ask": "Your one request if the offer is low, and the reason?", "model": "A figure tied to research or a skill they asked for."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`"I have another offer for much more, so you need to match it
by tonight."   (There is no other offer.)`,
      options: ["It rests on an offer that does not exist, which can end the process", "It asks for more money, which a candidate should never do at any stage", "It is polite", "It mentions a date"],
      answer: [0], why: "Invented leverage is dishonest and easy to test." },
  ],
  held: { kind: "choice", prompt: "Offer A: 12 lakh, all fixed. Offer B: 13 lakh, of which 4 lakh is variable and usually half is paid. Which pays more in a likely year?",
      options: ["A", "B", "They are equal", "B by 1 lakh"],
      answer: [0], why: "B is 9 + 2 = 11 lakh in a likely year." },
  interview: [
    { q: "What are your salary expectations?",
      weak: "Anything is fine, I just want the job.",
      strong: "A researched range for this role and level, tied to what I bring, noting I want to see the whole package, and asking what they have budgeted.",
      points: ["research", "range", "whole package"],
      followups: [["That is above our range.", "Thank them, ask what the range is, and whether review timing or other parts can move. Decide against your minimum."], ["What are you earning now?", "The truthful figure if you choose to share it, then the value you are seeking and why."], ["Can you join in two weeks?", "Yes only if true. Otherwise the real date and whether it can be negotiated."]] },
    { q: "The offer is lower than you hoped. What do you do?",
      weak: "Reject it at once.",
      strong: "Ask for it in writing and time to think, compare with my minimum and other parts, make one reasoned request, then decide.",
      points: ["calm", "one reasoned request", "clear decision"] },
  ],
  checked: {"source": "MIT Career Advising: salary negotiation", "url": "https://capd.mit.edu/resources/demystifying-the-salary-negotiation-process-5-key-takeaways-from-mit-alumni/", "date": "24 December 2026"},
});
