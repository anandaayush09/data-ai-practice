import { d, r } from '../../schema';
export default d({
  teach: "This question opens most interviews. It is not a request for your life story. It asks: why are you a reasonable person to be talking to about this job?\n\n### A shape that works\n1. **Now.** What you do or study, in one sentence with your focus.\n2. **Proof.** One or two pieces of work with a result.\n3. **Next.** Why this role follows from that.\n\nSixty to ninety seconds is enough. Stop, and let them choose what to ask.\n\n### Build it from the job advert\nUnderline the three things the advert repeats. Choose proofs that show those three. The same person should give a different opening for an analyst role and an AI engineering role: same facts, different selection.\n\n### Sound like yourself\nWrite it once, then reduce it to five or six key words and speak from those. A recited paragraph is easy to hear and falls apart if interrupted. Record yourself: you will catch filler words and sentences that never end.\n\n### What to leave out\nSchool marks from years ago, family details, a list of every tool, and anything you cannot discuss for two more minutes. Everything you mention is an invitation to be asked about it.\n\n### Gaps and changes\nIf you changed field, say what pulled you and what you did about it. One clear sentence is better than an apology. Evidence of work carries more weight than a description of enthusiasm.\n\n### Check the ending\nEnd on them, not on you: the part of this role you want to do. It hands the interviewer an easy next question and shows you read the advert.\n\n### Practise the first sentence most\nNerves are worst at the start. If the opening line comes without effort, the rest usually follows.",
  example: { kind: "text",
      code: "An invented candidate applying for a data analyst role.",
      output: "I am finishing an engineering degree and for the past year I have worked mainly on data: SQL, Python and dashboards. In an internship I rebuilt a weekly stock report that took a day by hand, so it now runs on demand, and I found two errors in the old version while doing it. I enjoyed the part where a number turned into a decision about what to reorder. Your advert asks for someone who can own reporting and explain it to non-technical teams, and that is the work I want to do next.",
      steps: ["Present: field and focus in one sentence.", "Proof: one piece of work, its effect, and a detail that shows care.", "Link: what was enjoyable about it.", "End: the requirement from the advert and the wish to do it."] },
  practice: [
    { kind: "choice", prompt: "Which first sentence is strongest for a data role?",
      options: ["I work mostly with SQL and Python, and last year I turned a day-long report into one that runs on demand", "I was born in a small town and did my schooling there", "I am a hardworking, sincere and quick learner who is passionate about data and always gives one hundred per cent", "You can see everything on my resume"],
      answer: [0], why: "It gives focus and proof at once." },
    { kind: "case", prompt: "Draft your own for one real advert.", steps: [{"ask": "Which three things does the advert ask for most?", "model": "Note its own words. Pick the three it repeats or puts first."}, {"ask": "Which one or two pieces of your work show them?", "model": "Real work, each with an effect you can explain."}, {"ask": "Say it aloud in under ninety seconds, ending on the role.", "model": "Now, proof, next. Time it twice and cut the slower parts."}] },
    { kind: "choice", prompt: "Find the main flaw in this introduction.", code: r`I am a passionate and dedicated person. I know Python, SQL,
Excel, Power BI, TensorFlow and Docker. I love challenges and
I am looking for a good opportunity to grow.`,
      options: ["It lists traits and tools and offers no evidence or link to the job", "It is under ninety seconds", "It mentions a degree", "It starts with what the candidate does now, not with their schooling"],
      answer: [0], why: "Claims such as \"passionate\" cannot be checked, and nothing ties them to the role." },
  ],
  held: { kind: "choice", prompt: "You are applying for an AI engineering role after mostly analyst work. What should the introduction lead with?",
      options: ["The work closest to building and checking AI systems, with a result", "The job you held longest, to show that you stay and deliver over years", "An honest note that you are not yet an engineer, with your plan to become one", "The courses and certificates that show you have covered the AI syllabus"],
      answer: [0], why: "Select the evidence that matches this role." },
  interview: [
    { q: "Tell me about yourself.",
      weak: "My name is so and so, I did my schooling and degree, my hobbies are music and cricket.",
      strong: "What I do now, one or two proofs with results, and why this role comes next, in about ninety seconds.",
      points: ["now, proof, next", "tied to the job", "short"],
      followups: [["Tell me more about that report.", "The problem, your part, one decision and the result with how you checked it."], ["Why are you moving from your current focus?", "What draws you, and what you have already done towards it."], ["What would your last manager say about you?", "One strength they have actually mentioned, with the situation that showed it."]] },
    { q: "Walk me through your resume.",
      weak: "Reading each line aloud in order.",
      strong: "A short path through it: why each step led to the next, spending most time on the part relevant to this job.",
      points: ["a thread", "weighted to relevance"] },
  ],
  checked: {"source": "UK National Careers Service: common interview questions", "url": "https://nationalcareers.service.gov.uk/careers-advice/top-10-interview-questions", "date": "24 December 2026"},
});
