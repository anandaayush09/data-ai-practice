import { c, r } from '../schema';
export default c({
  title: "pandas 3 changes",
  depth: "working",
  understand: {
    what: "pandas 3 makes copy-on-write the only behaviour and uses a dedicated string type for text by default.",
    why: "Old code that changed a selection to change the original now does nothing to it.",
    how: "Change the original in one step with `df.loc[mask, col] = value`. Any selection behaves as its own copy. Check text columns with `pd.api.types.is_string_dtype`, not by comparing with `object`.",
    when: "Upgrading older notebooks and reading answers written for pandas 1 or 2.",
    alternatives: "Pin the old version while you fix warnings.",
    misleads: "Chained assignment such as `df[df.a > 1]['b'] = 0` runs and leaves `df` unchanged, so the report is silently wrong.",
    code: r`df.loc[df["a"] > 1, "b"] = 0          # changes df
part = df[df["a"] > 1]; part["b"] = 0   # changes only part`,
  },
  practice: [
    { kind: "python", bug: true, packages: ["pandas"], prompt: "`cap(df)` should set every `amount` above 1000 to 1000 in the returned frame. Fix it.",
      starter: r`import pandas as pd
def cap(df):
    df[df["amount"] > 1000]["amount"] = 1000
    return df`,
      solution: r`import pandas as pd
def cap(df):
    df.loc[df["amount"] > 1000, "amount"] = 1000
    return df`,
      tests: r`d = pd.DataFrame({"amount": [500, 1500, 3000]})
assert cap(d)["amount"].tolist() == [500, 1000, 1000]` },
  ],
  interview: [{ q: "What does copy-on-write change in pandas?", weak: "It makes pandas faster, nothing else.",
    strong: "Every selection behaves like a copy: modifying it never modifies the original, and pandas only copies the memory when something is actually written. So chained assignment no longer works and I assign through one `.loc` call.",
    points: ["selections act as copies", "lazy copying", "assign with one loc"] }],
  apply: [["Banking", "Capping values in a risk feed."], ["E-commerce", "Fixing category labels in a catalogue."], ["Education", "Correcting marks for one class."]],
  cards: [["How do you change rows that match a condition?", "df.loc[mask, col] = value."], ["Does editing a filtered frame change the original?", "No."]],
  more: "pandas docs: Copy-on-Write.",
});
