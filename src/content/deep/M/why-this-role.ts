import { d, r } from '../../schema';
export default d({
  teach: "The interviewer is checking two things: do you understand what the job is, and would you stay? A generic answer fails both.\n\n### Three parts\n1. **The work.** Name a task from the advert that you want to do.\n2. **Them.** One specific thing about this company or team, and why it matters to you.\n3. **You.** What you bring to it, with a short proof.\n\n### Do the research, in order\nRead the advert twice. Use the product if you can. Read recent announcements and any engineering or data blog. Note one thing you found interesting and one question it raised. Twenty minutes is usually enough to be more specific than most candidates.\n\n### The swap test\nReplace the company name in your answer with a competitor's. If nothing needs to change, the answer is not specific yet.\n\n### Be honest about motive\nPay and location are real reasons and need not be denied, but they are not an answer to this question. Lead with the work. If you want to learn something, say what you bring in exchange.\n\n### When you know little about them\nSome firms publish almost nothing. Then be specific about the role and the problem type, and turn the gap into a good question: \"The advert mentions forecasting; which decisions depend on it?\"\n\n### Avoid\nFlattery such as \"you are the market leader\". Facts recited from the home page with no link to you. Saying you want any role in data.\n\n### A check before you go\nSay your answer to a friend and ask them which company it is about. If they cannot tell, add the detail that is only true of this one.",
  example: { kind: "text",
      code: "An invented candidate and an invented company that sells software to clinics.",
      output: "The role is mostly building and checking the reports clinics use to plan staffing, and that is the work I liked most in my internship: turning messy records into a number someone acts on. I tried your demo and noticed the no-show report breaks it down by appointment type, which suggests you care about what a clinic can change, not only what happened. I have built a similar breakdown and learned how quickly small groups mislead, and I would like to do that properly here.",
      steps: ["The first sentence names the task and why it appeals, with evidence.", "The second shows real research and draws a conclusion from it.", "The third offers something and admits there is more to learn."] },
  practice: [
    { kind: "choice", prompt: "Which answer passes the swap test?",
      options: ["Your advert says analysts present directly to store managers, and I want to be close to the people who act on my work", "You are a leading company with great culture", "I want to grow my career in a dynamic environment where I can learn from talented people and take on new challenges", "I am interested in data"],
      answer: [0], why: "It refers to something particular to this role." },
    { kind: "case", prompt: "Prepare for one real company.", steps: [{"ask": "One task from the advert you want to do, and why?", "model": "A concrete task and a reason rooted in something you have done."}, {"ask": "One specific observation about the company?", "model": "From their product, advert or writing. Say what you infer from it."}, {"ask": "What do you bring, with one proof?", "model": "A skill the advert asks for and a short example with an effect."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`I want to join because it is a great place to learn, the brand
will look good on my resume and the salary is attractive.`,
      options: ["It is about what the candidate receives and names nothing about this job", "It is polite", "It mentions wanting to learn, which suggests the candidate is not ready", "It is short"],
      answer: [0], why: "Every company offers learning; nothing here shows interest in this one." },
  ],
  held: { kind: "choice", prompt: "You cannot find much about a small company. What is the best approach?",
      options: ["Be specific about the role and problem, and ask about what you could not find", "Describe what companies of this kind usually do well, as if it were true of this one", "Talk about what you want to learn and where you hope to be in a few years", "Say there was little to find, and ask them to tell you what the company does"],
      answer: [0], why: "Honest specifics plus a good question show preparation." },
  interview: [
    { q: "Why do you want to work here?",
      weak: "It is a reputed company and I will get good exposure.",
      strong: "A task in the role I want to do, one specific thing about the company and why it matters, and what I bring.",
      points: ["specific work", "specific to them", "what I bring"],
      followups: [["What do you know about our main product?", "What it does, who pays for it, and one thing you noticed using it."], ["Which part of the advert would you find hardest?", "An honest gap, what carries over, and how you would close it."], ["Where else are you interviewing?", "Say truthfully that you are looking at similar roles, and what makes this one appeal."]] },
    { q: "Why this role and not another kind of data role?",
      weak: "All data roles are similar.",
      strong: "The day-to-day I want, with the evidence that I do it well, and how it differs from the nearby role.",
      points: ["knows the difference", "evidence"] },
  ],
  checked: {"source": "UK National Careers Service: interview advice", "url": "https://nationalcareers.service.gov.uk/careers-advice/interview-advice", "date": "24 December 2026"},
});
