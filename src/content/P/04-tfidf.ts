import { c, r } from '../schema';
export default c({
  title: "TF-IDF baseline",
  depth: "working",
  understand: {
    what: "Representing text by word counts weighted down for words common everywhere, then a linear model.",
    why: "A fast, cheap, explainable baseline that is often hard to beat.",
    how: "Fit the vectoriser on training text only, add word pairs, train logistic regression, read the errors and weights.",
    when: "First attempt at any text classification.",
    misleads: "It ignores word order and meaning. Fitting on all data leaks.",
  },
  practice: [
    { kind: "python", prompt: "Complete `model()` returning a fitted pipeline of TF-IDF and logistic regression.", packages: ["scikit-learn"], 
      starter: r`from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
def model(texts, labels):
    return None`,
      solution: r`from sklearn.pipeline import make_pipeline
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
def model(texts, labels):
    return make_pipeline(TfidfVectorizer(), LogisticRegression()).fit(texts, labels)`,
      tests: r`texts = ["card lost", "lost my card", "card stolen", "loan rate", "rate of loan", "apply for loan"]
labels = ["card", "card", "card", "loan", "loan", "loan"]
m = model(texts, labels)
assert m.predict(["i lost the card", "loan interest rate"]).tolist() == ["card", "loan"]` },
  ],
  interview: [{ q: "Why start with TF-IDF instead of a language model?", weak: "Because it is old and simple.",
    strong: "It takes minutes, costs nothing per call, can be explained, and sets the bar a bigger model must beat by enough to justify its cost.",
    points: ["baseline bar", "cost and explainability"] }],
  apply: [["Banking", "Routing queries."], ["Customer support", "Tagging tickets."], ["Cybersecurity", "Flagging phishing text."]],
  cards: [["What does IDF reduce?", "The weight of words found in many documents."], ["Fit the vectoriser on what?", "Training data only."]],
  more: "Your learning notes on baselines.",
});
