import { d, r } from '../../schema';
export default d({
  teach: "Tools change quickly, so interviewers ask how you learn. A claim of being a fast learner proves nothing. A short account with dates and a result does.\n\n### What to include\n1. **The gap.** What you needed and did not know.\n2. **The deadline.** How long you had.\n3. **The method.** What you read, built and asked, in order.\n4. **The check.** How you knew you had understood it.\n5. **The result.** What you shipped, and what you still did not know.\n\n### A method worth describing\nRead the official quick start. Build the smallest thing that runs end to end. Break it on purpose. Then read the part of the documentation that explains what broke. Ask someone experienced a specific question with what you already tried.\n\n### Answering \"you have not used X\"\nDo not bluff and do not stop at \"no\". Say what you have used that is close, which ideas carry over, what is different, and how you would get going in the first week.\n\n### Know the difference between levels\n\"I have read about it\", \"I have built a small project\" and \"I have run it in production\" are three claims. State which is true. Interviewers ask one detailed question to check.\n\n### Evidence\nKeep the small projects you built while learning. A repository with a short README is better than a certificate alone.\n\n### Prepare the next one\nChoose one tool from a job advert that you lack, spend an evening on its quick start and note what carried over. You then have a fresh, true example.",
  example: { kind: "text",
      code: "An invented example. Question: \"You have not used Airflow. How would you manage?\"",
      output: "I have not used Airflow. I have scheduled a daily pipeline with cron and a script, so I know the problems it addresses: order between steps, retries and knowing when something failed. When I needed Docker for a project I had never used it either; in four days I read the getting-started guide, containerised one service, broke the networking, fixed it and then moved the rest. I would do the same with Airflow: rebuild my cron pipeline as a small DAG in the first week and ask a teammate to review it.",
      steps: ["It says no plainly.", "It names the related experience and the ideas that carry over.", "It gives evidence from a past case with days and steps.", "It ends with a concrete first-week plan."] },
  practice: [
    { kind: "choice", prompt: "Which answer to a skills gap is strongest?",
      options: ["Not yet. I have used something similar, this carries over, and here is how I would start", "Yes, I know it well", "No", "I am a very quick learner, so I am confident I can pick up anything this role needs from me"],
      answer: [0], why: "Honest, connected to evidence and with a plan." },
    { kind: "case", prompt: "Prepare your example.", steps: [{"ask": "What did you have to learn, and by when?", "model": "A real tool or idea and a real deadline."}, {"ask": "What did you do first, second, third?", "model": "Specific sources and small builds."}, {"ask": "How did you check you understood it?", "model": "It ran on real data, a test passed, or someone reviewed it."}, {"ask": "What did you still not know at the end?", "model": "One honest item and how you dealt with it."}] },
    { kind: "choice", prompt: "Find the flaw.", code: r`"Yes, I have good experience in Kubernetes. I have watched
a full course on it."`,
      options: ["It claims experience that one follow-up would expose", "It is positive", "It names a specific tool instead of describing skills", "It is short"],
      answer: [0], why: "Watching videos is not using a tool." },
  ],
  held: { kind: "choice", prompt: "How do you show that you understood something new, not only read it?",
      options: ["Built a small working version and explained why it behaves as it does", "Summarised the official documentation in your own notes and shared them with the team", "Finished a well-rated course and can list every topic that it covered, in order", "Got a published example running and can show the same output as the author did"],
      answer: [0], why: "Building and explaining are the checks." },
  interview: [
    { q: "Tell me about a time you had to learn something quickly.",
      weak: "I learn everything quickly.",
      strong: "What I needed and by when, the steps I took, how I checked understanding, what shipped and what I still did not know.",
      points: ["deadline", "method", "check", "result"],
      followups: [["Which resource helped most, and why?", "Name it and the specific thing it cleared up."], ["What did you get wrong at first?", "A real misunderstanding and how you found it."], ["Could you still do it today?", "Say what you remember and what you would look up."]] },
    { q: "How do you keep up with changes in this field?",
      weak: "I read a lot of posts.",
      strong: "A small routine: two or three sources I trust, and trying one thing by building it, with a recent example of something I adopted or rejected and why.",
      points: ["routine", "recent example"] },
  ],
  checked: {"source": "UK National Careers Service: interview advice", "url": "https://nationalcareers.service.gov.uk/careers-advice/interview-advice", "date": "24 December 2026"},
});
