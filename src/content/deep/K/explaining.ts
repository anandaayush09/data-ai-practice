import { d, r } from '../../schema';
export default d({
  teach: "An interviewer asks about a project to find out what you did, how you think and where to dig next. A list of tools answers none of that. A good account is short, has a shape and leaves obvious places to ask more.\n\n### Five parts, about two minutes\n1. **Problem.** Who had it, and what it cost them. One or two sentences a non-specialist follows.\n2. **Your role.** Team size and what was yours. Say \"I\" for your work and \"we\" for shared work.\n3. **Approach.** The flow in a few steps: what goes in, what happens, what comes out.\n4. **The hard part.** One decision or failure, and why it was hard.\n5. **Result.** A measured change, how you measured it and one limit.\n\n### Lead with the point\nOpen with the problem and the outcome in the first fifteen seconds. If they stop you early, they already have the important part.\n\n### Leave hooks\nMention the hard decision without exhausting it: \"we could not trust the scores at first, which I can come to\". The follow-up then lands where you are strongest.\n\n### Three versions\nPrepare a thirty-second summary, a two-minute account and a ten-minute walk through. Practise them aloud, not only in your head, and time them. Speaking shows you the sentences that are too long.\n\n### Common mistakes\nStarting with the technology. Describing the team's work as your own. Claiming a result you cannot define. Speaking for five minutes without a pause. Memorising a script that breaks at the first interruption: remember the five points instead.\n\n### When you are unsure\nIf you did not measure the result, say so and say how you would. That is a far stronger answer than a number that falls apart at the second question.",
  example: { kind: "text",
      code: "An invented example: a tool that sorts helpdesk messages for a college. Question: \"Tell me about a project.\"",
      output: "Our college helpdesk was sorting about 300 messages a day by hand, and urgent ones could wait a day. I built a tool that labels each message and puts urgent ones first. I owned the data, the model and the screen; a classmate handled deployment. Messages are cleaned, classified by a small model, and anything it is unsure about goes to a person. The hard part was that staff disagreed on what \"urgent\" meant, so I had two of them label the same 200 messages and we rewrote the rule before training. On a month of later messages, urgent ones were seen within two hours instead of the next day. It still struggles with mixed-language messages.",
      steps: ["The first two sentences give the problem and what was built.", "\"I owned ... a classmate handled\" separates your work from shared work.", "One hard part is told with what was done about it, leaving a hook for follow-ups.", "The result has a comparison, a time frame and an honest limit."] },
  practice: [
    { kind: "choice", prompt: "Which opening sentence is strongest?",
      options: ["Support staff were losing a day on urgent messages, so I built a tool that moves them to the front.", "I used Python, FastAPI, a language model and Docker.", "It is a very interesting project that taught me a great many things about teamwork, tools and how to manage my time.", "First I will tell you about the history of our team."],
      answer: [0], why: "It gives the problem, the person affected and what was built, in one sentence." },
    { kind: "case", prompt: "Plan the two-minute account of one project of yours. Answer each step aloud, then compare.", steps: [{"ask": "Problem: who had it and what did it cost?", "model": "A named group of people and a concrete cost such as hours, money or errors. If you have no figure, describe what went wrong for them."}, {"ask": "What exactly was yours?", "model": "Name the parts you designed, wrote or decided, and what others did. \"I\" for yours."}, {"ask": "One hard decision and why?", "model": "The options, the reason for your choice and what it cost you."}, {"ask": "Result and how it was measured?", "model": "Before and after, on what data, over what period, plus one limit."}] },
    { kind: "choice", prompt: "Find the biggest flaw in this account.", code: r`We built a RAG chatbot with a vector database and re-ranking.
I worked on it for three months. It performs very well and
everyone liked it.`,
      options: ["It never says what problem existed or for whom", "It is too short", "It mentions a library by name, which is never allowed", "It does not thank the team"],
      answer: [0], why: "Without a problem, no result can be judged and there is nothing to ask about except tools." },
  ],
  held: { kind: "choice", prompt: "An interviewer interrupts after forty seconds with a detailed question. What should you do?",
      options: ["Answer it, then offer to finish the overview", "Ask to finish the overview first, so the answer has the full context", "Restart the account and work the answer into it at the right point", "Give the rest of the overview faster, then come back to the question"],
      answer: [0], why: "Their question shows what they care about. Answer it and offer to continue." },
  interview: [
    { q: "Tell me about the project you are proudest of.",
      weak: "It was a machine learning project. I did data cleaning, modelling and deployment.",
      strong: "The problem and who had it, my part, one decision with its reason, what broke, and a measured result with its limit, in about two minutes.",
      points: ["problem first", "own part", "measured result"],
      followups: [["What was the hardest part?", "One specific obstacle, what you tried, what worked and how you knew."], ["What would you do differently?", "A real weakness, the change, and how you would test that it helped."], ["How do you know it helped anyone?", "The measure, the comparison and the period. If nobody measured it, say so and name the measure you would use."]] },
    { q: "Explain your project to someone with no technical background.",
      weak: "It uses embeddings and a transformer to classify intents.",
      strong: "People were waiting too long for urgent help. My tool reads each message and puts the urgent ones at the top, and asks a person when it is unsure.",
      points: ["no jargon", "the effect on people"] },
  ],
  checked: {"source": "UK National Careers Service: the STAR method", "url": "https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method", "date": "24 December 2026"},
});
