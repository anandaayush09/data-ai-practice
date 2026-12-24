import { c, r } from '../schema';
export default c({
  title: "Row-level security",
  depth: "conceptual",
  understand: {
    what: "Roles with DAX filters that limit which rows each viewer sees, for example only their region.",
    why: "One report can serve many teams without leaking each other's figures.",
    when: "Whenever viewers must not see all the data.",
    how: "Define a role with a filter, often using a table that maps `USERPRINCIPALNAME()` to regions, then assign people to the role in the service. Test with View as.",
    alternatives: "Security at the database when many tools read it; separate datasets as a last resort.",
    misleads: "It restricts viewers, not people with edit rights on the workspace. Hiding a page or a column is not security. Totals are of the visible rows only, which readers may take for company totals.",
    code: r`[email] = USERPRINCIPALNAME()`,
  },
  practice: [
    { kind: "sql", prompt: "The same idea in SQL: return the `amount` total visible to `ravi@example.com`, using the access table.",
      setup: "CREATE TABLE sales(region text, amount numeric); INSERT INTO sales VALUES ('North',500),('South',300),('West',200); CREATE TABLE access(email text, region text); INSERT INTO access VALUES ('ravi@example.com','North'),('ravi@example.com','West'),('meera@example.com','South');",
      starter: "SELECT SUM(amount) AS visible FROM sales", solution: "SELECT SUM(s.amount) AS visible FROM sales s JOIN access a USING (region) WHERE a.email = 'ravi@example.com'" },
  ],
  interview: [{ q: "How do you let each sales manager see only their own region?", weak: "Make one report per manager.",
    strong: "One model with a mapping table of user to region and a role that filters on the signed-in user. Assign viewers to the role, test with View as, and remember workspace editors bypass it, so managers get viewer access.",
    points: ["dynamic role with a mapping table", "test", "editors bypass it"] }],
  apply: [["Healthcare", "Each clinic sees its own patients' counts."], ["HR", "Managers see only their team."], ["Banking", "Branch staff see their branch."]],
  cards: [["Which function returns the signed-in user in DAX?", "USERPRINCIPALNAME()."], ["Is hiding a page security?", "No."]],
  more: "Microsoft Learn: Row-level security (RLS) with Power BI.",
});
