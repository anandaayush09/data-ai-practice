import { d, r } from '../../schema';
export default d({
  teach: "**MongoDB** stores **documents**, JSON-like records that may hold nested objects and lists, grouped in collections.\n\n### Embed or reference\nThe guiding idea: data that is read together should be stored together.\n- **Embed** when the child belongs to the parent and stays small: the lines of an order.\n- **Reference** when it is shared, updated on its own or grows without end: customers, or a product's reviews.\n\nA document has a 16 MB limit, so an ever-growing list will eventually break.\n\n### Flexible is not schemaless\nThe application still expects a shape. Add schema validation and unique indexes so bad records are refused.\n\n### Queries and indexes\nWithout an index a query scans the collection. Index the fields you filter and sort on, and check with `explain`.\n\nTo require that **one** array element meets several conditions, use `$elemMatch`; separate conditions can be met by different elements.\n\n### Aggregation\nA pipeline of stages: `$match` early to cut rows, `$unwind` to open an array, `$group` to total, `$sort`, `$limit`.\n\n### Updates\nUse operators such as `$inc` and `$push`, which change a document atomically. Reading, editing in Python and writing back can lose another request's change. Multi-document transactions exist, but good embedding often avoids them.\n\n### Choosing the model\nList the screens or queries the application needs and how often each runs. Then shape documents so the common ones read a single document. This is the reverse of relational design, which starts from the facts and lets joins answer questions later. A rare report can be slower, or be built from a copy of the data elsewhere.\n\n### Common mistakes\n- Modelling it like a relational schema, with many lookups.\n- Unbounded arrays.\n- No indexes.\n- Read-modify-write for counters.",
  example: { kind: "python", packages: ["mongomock"],
      code: r`import mongomock
orders = mongomock.MongoClient().shop.orders
orders.insert_many([
    {'customer': 'asha', 'items': [{'sku': 'pen', 'qty': 2}, {'sku': 'ink', 'qty': 1}]},
    {'customer': 'ravi', 'items': [{'sku': 'pen', 'qty': 5}]},
])
pipeline = [
    {'$unwind': '$items'},
    {'$group': {'_id': '$items.sku', 'units': {'$sum': '$items.qty'}}},
    {'$sort': {'units': -1}},
]
for row in orders.aggregate(pipeline):
    print(row['_id'], row['units'])`,
      output: "pen 7\nink 1",
      steps: ["Order lines are embedded in each order.", "unwind makes one row per line.", "group adds the quantity for each product.", "sort puts the best seller first."] },
  practice: [
    { kind: "choice", prompt: "A product can have hundreds of thousands of reviews. How do you store them?",
      options: ["In their own collection, each review holding the id of its product", "Embedded as a list inside the product document, to read them together", "As one long text field on the product, with a line for each review", "Copied into every order that included the product, for quick reading"],
      answer: [0], why: "An unbounded list should not be embedded." },
    { kind: "python", prompt: "Write `spend(coll, n)`: return the top `n` customers as `(name, total)` using an aggregation; each order has `customer` and `total`.", packages: ["mongomock"],
      starter: r`import mongomock
def spend(coll, n):
    return []`,
      solution: r`import mongomock
def spend(coll, n):
    rows = coll.aggregate([
        {'$group': {'_id': '$customer', 'total': {'$sum': '$total'}}},
        {'$sort': {'total': -1}},
        {'$limit': n},
    ])
    return [(r['_id'], r['total']) for r in rows]`,
      tests: r`c = mongomock.MongoClient().db.o
c.insert_many([{'customer': 'a', 'total': 5}, {'customer': 'b', 'total': 20}, {'customer': 'a', 'total': 30}, {'customer': 'c', 'total': 1}])
assert spend(c, 2) == [('a', 35), ('b', 20)]` },
    { kind: "python", prompt: "This finds orders where one line is a pen **and** some other line has quantity above 4. Fix it to require both on the same line.", packages: ["mongomock"], bug: true,
      starter: r`import mongomock
def bulk_pens(coll):
    q = {'items.sku': 'pen', 'items.qty': {'$gt': 4}}
    return [d['_id'] for d in coll.find(q)]`,
      solution: r`import mongomock
def bulk_pens(coll):
    q = {'items': {'$elemMatch': {'sku': 'pen', 'qty': {'$gt': 4}}}}
    return [d['_id'] for d in coll.find(q)]`,
      tests: r`c = mongomock.MongoClient().db.o
c.insert_many([{'_id': 1, 'items': [{'sku': 'pen', 'qty': 1}, {'sku': 'ink', 'qty': 9}]}, {'_id': 2, 'items': [{'sku': 'pen', 'qty': 6}]}])
assert bulk_pens(c) == [2]` },
  ],
  held: { kind: "python", prompt: "Write `register(coll, email)`: create a unique index on `email`, insert, and return False if it already exists.", packages: ["mongomock"],
      starter: r`import mongomock
def register(coll, email):
    coll.insert_one({'email': email})
    return True`,
      solution: r`import mongomock
def register(coll, email):
    coll.create_index('email', unique=True)
    try:
        coll.insert_one({'email': email})
        return True
    except mongomock.DuplicateKeyError:
        return False`,
      tests: r`c = mongomock.MongoClient().db.u
assert register(c, 'a@x.test')
assert not register(c, 'a@x.test')
assert register(c, 'b@x.test')
assert c.count_documents({}) == 2` },
  interview: [
    { q: "MongoDB or PostgreSQL for a new service?",
      weak: "MongoDB, because it scales.",
      strong: "It depends on the data and queries. Related records with constraints and ad hoc joins favour PostgreSQL; self-contained documents of varying shape read by key favour MongoDB. PostgreSQL also has jsonb.",
      points: ["access patterns", "relationships and constraints", "not a slogan"],
      followups: [["The shape of the data is still changing.", "Either works; a jsonb column or documents give room, and I add constraints as the shape settles."], ["You need totals across customers.", "Both can, but SQL is usually simpler for many ad hoc reports, or I copy data to a warehouse."], ["What would make you change later?", "Frequent multi-document transactions or lookups in MongoDB suggest the model is relational."]] },
    { q: "Embed or reference?",
      weak: "Always embed.",
      strong: "Embed what is owned, small and read with the parent; reference what is shared, large, growing or updated separately.",
      points: ["read together", "growth and sharing"] },
  ],
  checked: {"source": "MongoDB manual: Data Modeling", "url": "https://www.mongodb.com/docs/manual/data-modeling/", "date": "24 December 2026"},
});
