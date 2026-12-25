import { c, r } from '../schema';
import { SHOP, EVENTS } from '../data';
export default c({
  title: "Sampling and bias",
  depth: "working",
  understand: {
    what: "You study a sample to learn about a population. Bias is a systematic difference between the two that more data does not fix.",
    why: "A precise number from the wrong people is worse than a rough one from the right people.",
    how: "Random sampling gives every unit a known chance. Stratify to guarantee small groups appear. Watch selection, survivorship, non-response and time-window bias.",
    when: "Before trusting any survey, log extract or training set.",
    misleads: "A million rows feels reliable. If they come only from active users, they say nothing about those who left.",
    code: r`import random
random.seed(1)
sample = {region: random.sample(ids, 100) for region, ids in by_region.items()}`,
  },
  practice: [
    { kind: "choice", prompt: "A survey inside the app finds 90% of users are satisfied. What is the main problem with reporting that all customers are satisfied?", options: ["The sample excludes people who already stopped using the app", "90 is a suspiciously round number, so it must have been estimated", "People who answer may differ from people who ignore the survey", "Percentages cannot describe satisfaction"], answer: [0, 2], why: "Survivorship and non-response bias. A larger sample of the same kind would not remove either." },
    { kind: "choice", prompt: "A churn model trains on last week's customers, a festival sale week. What is the risk?", options: ["The model learns behaviour that is not typical of other weeks", "Nothing to worry about, as long as the week has enough rows in it", "The data is too recent to use"], answer: [0], why: "The sample must cover the conditions the model will meet." },
  ],
  interview: [{ q: "How would you check whether a dataset is biased for your question?", weak: "Make sure it is big enough.",
    strong: "I ask how a row got into the data and who could not have. I compare the sample's mix with the known population, check time coverage and missing values by group, and state what the conclusion does not cover.",
    points: ["how rows are selected", "compare with population", "missingness by group", "state limits"] }],
  apply: [["HR and recruiting", "A hiring model trained only on people who were hired."], ["Healthcare", "Trials that under-represent older patients."], ["Education", "Course feedback from only those who finished."]],
  cards: [["Does a bigger sample remove bias?", "No, only random error shrinks."], ["What is survivorship bias?", "Studying only those who remained."]],
  more: "Practical Statistics for Data Scientists, chapter 2.",
});
