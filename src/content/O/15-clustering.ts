import { c, r } from '../schema';
export default c({
  title: "Clustering",
  depth: "conceptual",
  understand: {
    what: "Grouping similar items without labels: k-means, hierarchical, density-based.",
    why: "It suggests segments or structure you did not define.",
    when: "Exploration, segmentation, grouping similar texts.",
    how: "Scale features, try several k, look at silhouette and at whether the groups make sense and lead to different actions.",
    misleads: "k-means always returns k groups, even from noise. Unscaled features let one column decide.",
    code: r`KMeans(n_clusters=4, n_init=10).fit(StandardScaler().fit_transform(X))`,
  },
  practice: [
    { kind: "choice", prompt: "Which help check that clusters are meaningful?", options: ["They stay similar on a resample of the data", "They differ on things you would act on", "The k-means run finished without raising any error", "k was chosen to be 5"], answer: [0, 1], why: "Stability and usefulness matter; running successfully proves nothing." },
  ],
  interview: [{ q: "How do you choose the number of clusters?", weak: "Always 3.",
    strong: "Elbow and silhouette as hints, then stability and whether the groups are distinct and actionable. Often the business can only use a handful.",
    points: ["several signals", "stability", "usefulness"] }],
  cards: [["Why scale before k-means?", "Distances are dominated by large-valued features."], ["Does k-means find non-round clusters well?", "No."]],
  more: "scikit-learn: Clustering.",
});
