import { c, r } from '../schema';
export default c({
  title: "MongoDB documents",
  depth: "working",
  understand: {
    what: "Storing JSON-like documents in collections; related data is often embedded in one document.",
    why: "Flexible shapes and reading a whole object at once.",
    how: "Embed what is read together and bounded; reference what is large or shared; index queried fields; aggregate with pipelines.",
    when: "Varied, nested data such as conversations or product attributes.",
    alternatives: "PostgreSQL with JSONB covers many cases.",
    misleads: "Schema-less means the application must enforce shape. Unbounded arrays grow a document until it hurts.",
    code: r`db.orders.aggregate([{"$match": {"status": "paid"}},
  {"$group": {"_id": "$city", "total": {"$sum": "$amount"}}}])`,
  },
  practice: [
    { kind: "python", packages: ["mongomock"], prompt: "Write `totals(coll)` returning `{city: total}` of paid orders using an aggregation pipeline.",
      starter: r`import mongomock
def totals(coll):
    return {}`,
      solution: r`import mongomock
def totals(coll):
    rows = coll.aggregate([{"$match": {"status": "paid"}}, {"$group": {"_id": "$city", "total": {"$sum": "$amount"}}}])
    return {r["_id"]: r["total"] for r in rows}`,
      tests: r`coll = mongomock.MongoClient().db.orders
coll.insert_many([{"city": "Pune", "status": "paid", "amount": 5}, {"city": "Pune", "status": "paid", "amount": 7}, {"city": "Goa", "status": "cancelled", "amount": 9}])
assert totals(coll) == {"Pune": 12}` },
  ],
  interview: [{ q: "Embed or reference?", weak: "Always embed in MongoDB.",
    strong: "Embed when the data is read together, owned by the parent and bounded, like order items. Reference when it is shared, large or unbounded, like a user's full history.",
    points: ["access pattern", "bounded size", "sharing"] }],
  apply: [["Voice agents", "Call transcripts."], ["E-commerce", "Products with varying attributes."], ["Customer support", "Ticket threads."]],
  cards: [["MongoDB's unit of storage?", "A document."], ["Danger of unbounded arrays?", "Documents grow without limit."]],
  more: "MongoDB manual: Data modeling.",
});
