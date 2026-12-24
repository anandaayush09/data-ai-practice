import { d, r } from '../../schema';
export default d({
  teach: "NumPy stores numbers of one type in a compact block and runs operations over the whole block in compiled code. That is why a column operation is far faster than a Python loop, and why pandas and machine learning libraries are built on it.\n\n### Shape\nAn array has a **shape**, such as `(3, 4)` for 3 rows and 4 columns. `axis=0` runs **down** the rows, giving one result per column. `axis=1` runs **across**, giving one result per row. Passing `keepdims=True` keeps the reduced axis with length 1, which helps the next step line up.\n\n### Broadcasting\nWhen shapes differ, NumPy compares them from the last dimension backwards. Two dimensions are compatible if they are equal or one of them is 1; the 1 is stretched without copying. So a `(3, 4)` matrix minus a `(4,)` vector subtracts it from every row. To subtract one value per row you need shape `(3, 1)`.\n\n### Indexing\nA slice returns a **view** onto the same data, so changing it changes the original. Selecting with a boolean mask or a list of positions returns a copy. This is the opposite habit from pandas 3, so be careful when you switch.\n\n### Types\nAn integer array silently truncates a decimal assigned into it, and small integer types can overflow. Floating point sums are approximate: compare with `np.isclose`, not `==`.\n\n### Vectors in AI work\nCosine similarity is the dot product divided by both lengths. With rows of a matrix normalised once, `matrix @ query` scores them all.\n\n### Common mistakes\nA shape that broadcasts into a large wrong matrix without an error, using `std` without `ddof=1` when you want the sample figure, and changing a slice by accident.",
  example: { kind: "python", packages: ["numpy"],
      code: r`import numpy as np
sales = np.array([[10, 20, 30],
                  [ 1,  2,  3]])
print('per column', sales.sum(axis=0))
print('per row   ', sales.sum(axis=1))
share = sales / sales.sum(axis=1, keepdims=True)
print(share.round(2))
view = sales[0]
view[0] = 99
print(sales[0])`,
      output: "per column [11 22 33]\nper row    [60  6]\n[[0.17 0.33 0.5 ]\n [0.17 0.33 0.5 ]]\n[99 20 30]",
      steps: ["`axis=0` adds down each column; `axis=1` adds across each row.", "`keepdims=True` gives shape (2, 1), which broadcasts across the three columns, so each row is divided by its own total.", "`sales[0]` is a view of the first row.", "Changing the view changed the original array."] },
  practice: [
    { kind: "choice", prompt: "`a` has shape (5, 3) and `b` has shape (5,). What does `a - b` do?",
      options: ["Raises a shape error", "Subtracts b from each column", "Subtracts b from each row", "Returns shape (5, 5)"],
      answer: [0], why: "Shapes are compared from the right: 3 and 5 differ and neither is 1. Use b[:, None] to subtract per row." },
    { kind: "python", prompt: "Write `standardise(x)` for a 2-D array: subtract each column mean and divide by each column standard deviation. A column with no spread should become zeros.", packages: ["numpy"],
      starter: r`import numpy as np
def standardise(x):
    return (x - x.mean()) / x.std()`,
      solution: r`import numpy as np
def standardise(x):
    sd = x.std(axis=0)
    sd = np.where(sd == 0, 1, sd)
    return (x - x.mean(axis=0)) / sd`,
      tests: r`x = np.array([[1., 10., 5.], [3., 30., 5.]])
assert np.allclose(standardise(x), [[-1, -1, 0], [1, 1, 0]])` },
    { kind: "python", prompt: "`top_k(docs, query, k)` should return the positions of the `k` rows most similar by cosine similarity, best first. It ranks by the raw dot product, so long vectors win. Fix it.", packages: ["numpy"], bug: true,
      starter: r`import numpy as np
def top_k(docs, query, k):
    scores = docs @ query
    return list(np.argsort(-scores)[:k])`,
      solution: r`import numpy as np
def top_k(docs, query, k):
    scores = docs @ query / (np.linalg.norm(docs, axis=1) * np.linalg.norm(query))
    return list(np.argsort(-scores, kind='stable')[:k])`,
      tests: r`docs = np.array([[10., 10.], [1., 0.], [0., 1.]])
assert top_k(docs, np.array([1., 0.]), 2) == [1, 0]` },
  ],
  held: { kind: "python", prompt: "Write `row_max_position(x)`: for each row, the column position of its largest value, as a list.", packages: ["numpy"],
      starter: r`import numpy as np
def row_max_position(x):
    return [int(x.argmax())]`,
      solution: r`import numpy as np
def row_max_position(x):
    return x.argmax(axis=1).tolist()`,
      tests: r`assert row_max_position(np.array([[1, 9, 2], [7, 0, 3], [0, 0, 5]])) == [1, 0, 2]` },
  interview: [
    { q: "What is broadcasting and when can it bite you?",
      weak: "It sends data to all cores.",
      strong: "It lets arrays of different shapes combine by stretching dimensions of length 1. It bites when a column vector (n, 1) meets a flat one (n,) and produces an n by n matrix with no error.",
      points: ["stretching size 1", "silent large result"],
      followups: [["How do you guard against it?", "Assert shapes at the boundaries and reshape explicitly."], ["Does it copy the stretched data?", "No, the stretching is virtual, though the result is allocated in full."], ["Memory for (100000, 1) minus (100000,)?", "Ten billion values, about 80 GB of float64, so it fails."]] },
    { q: "Why is a NumPy operation faster than a Python loop?",
      weak: "NumPy uses a GPU.",
      strong: "The values share one type and sit contiguously, so compiled loops run without per-item type checks and object overhead, often using processor vector instructions.",
      points: ["one type, contiguous", "compiled loop"] },
  ],
  checked: {"source": "NumPy documentation: Broadcasting", "url": "https://numpy.org/doc/stable/user/basics.broadcasting.html", "date": "24 December 2026"},
});
