import { d, r } from '../../schema';
export default d({
  teach: "Documents are split into **chunks** so that search can return the relevant part instead of the whole file. How you split often matters more than which model you use.\n\n### The trade-off\nSmall chunks give precise matches and lose context. Large chunks keep context, but one embedding then stands for several topics and matches all of them weakly.\n\n### Methods\n- **Fixed size** with some overlap: simple and a fair baseline.\n- **By structure**: headings, sections, paragraphs; best for manuals and policies.\n- **By meaning**: start a new chunk where the topic shifts.\n- **Parent and child**: search small chunks, then give the model the larger section around the hit.\n\n### Add context to each chunk\nA line such as the document title and section heading helps both search and the model, because \"it must be done within 30 days\" is useless without knowing what \"it\" is.\n\n### Tables, code and scans\nKeep a table or a function whole, repeat table headers if you must split, and check what your parser actually extracted. Much poor retrieval is poor parsing.\n\n### Choosing sizes\nWrite a set of real questions with the passage that answers each, then compare settings on how often that passage is retrieved. Token limits of the embedding model set the upper bound.\n\n### Keep metadata\nSource, page, version, date and access rights travel with each chunk, so you can cite, filter and delete.\n\nRead a random sample of chunks yourself before indexing. Broken words, repeated page headers and half tables are obvious to a reader and invisible in a score.\n\n### Common mistakes\n- One size for every kind of document.\n- Cutting mid-sentence or mid-table.\n- Huge overlap that fills results with near-duplicates.",
  example: { kind: "python",
      code: r`words = 'Leave policy. Staff get 20 days. Unused days lapse in March. Travel policy. Book through the portal.'.split()
def chunk(words, size, overlap):
    step = size - overlap
    return [' '.join(words[i:i + size]) for i in range(0, len(words) - overlap, step)]
for i, c in enumerate(chunk(words, 8, 2), 1):
    print(i, c)`,
      output: "1 Leave policy. Staff get 20 days. Unused days\n2 Unused days lapse in March. Travel policy. Book\n3 policy. Book through the portal.",
      steps: ["Text is cut every eight words, repeating two.", "The cuts ignore sentences and topics.", "One chunk mixes the end of the leave policy with the start of travel.", "Splitting at headings would keep each policy together."] },
  practice: [
    { kind: "choice", prompt: "Search returns the right section but the answer misses the condition stated just before it. What helps most?",
      options: ["Returning the surrounding section along with the matching chunk", "Making every chunk far smaller so that matching is more exact", "Raising the temperature of the model that writes the answer", "Removing the overlap so that no sentence is repeated anywhere"],
      answer: [0], why: "Match small, read larger." },
    { kind: "python", prompt: "Write `by_heading(lines)`: group lines into `(heading, text)` pairs; a heading line starts with `#`. Join the text lines with a space.",
      starter: r`def by_heading(lines):
    return []`,
      solution: r`def by_heading(lines):
    out = []
    for line in lines:
        if line.startswith('#'):
            out.append([line.lstrip('# '), []])
        elif out:
            out[-1][1].append(line)
    return [(h, ' '.join(t)) for h, t in out]`,
      tests: r`assert by_heading(['# A', 'x', 'y', '## B', 'z']) == [('A', 'x y'), ('B', 'z')]
assert by_heading([]) == []` },
    { kind: "python", prompt: "These chunks do not say where they came from, so “within 30 days” is meaningless. Prefix each with `title > heading: `.", bug: true,
      starter: r`def label(title, sections):
    return [text for heading, text in sections]`,
      solution: r`def label(title, sections):
    return [f'{title} > {heading}: {text}' for heading, text in sections]`,
      tests: r`assert label('HR', [('Claims', 'within 30 days')]) == ['HR > Claims: within 30 days']` },
  ],
  held: { kind: "python", prompt: "Write `dedupe(hits, max_overlap)`: `hits` are `(start, end)` word ranges in ranked order; skip a hit that shares more than `max_overlap` words with one already kept.",
      starter: r`def dedupe(hits, max_overlap):
    return hits`,
      solution: r`def dedupe(hits, max_overlap):
    kept = []
    for s, e in hits:
        if all(min(e, ke) - max(s, ks) <= max_overlap for ks, ke in kept):
            kept.append((s, e))
    return kept`,
      tests: r`assert dedupe([(0, 100), (80, 180), (50, 150)], 20) == [(0, 100), (80, 180)]
assert dedupe([(0, 10), (10, 20)], 0) == [(0, 10), (10, 20)]` },
  interview: [
    { q: "How would you chunk a 200-page policy manual?",
      weak: "500 tokens with 50 overlap.",
      strong: "Parse it properly, split by heading and subsection with a size cap, keep tables whole, prefix each chunk with its heading path, store page and version, then measure retrieval on real questions and adjust.",
      points: ["split by structure", "heading context", "measure retrieval"],
      followups: [["Sections vary from two lines to ten pages.", "Merge tiny ones with their parent and split large ones at paragraphs."], ["It is a scanned PDF.", "Run OCR or a layout-aware parser and check samples by eye before indexing."], ["A new version arrives.", "Replace chunks by document id and version so old ones cannot be returned."]] },
    { q: "Why use overlap, and what does it cost?",
      weak: "It has no cost.",
      strong: "It keeps a sentence that straddles a boundary whole in one chunk, at the price of more storage and repeated results.",
      points: ["boundary sentences", "duplicates and storage"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 6, RAG and Agents: chunking strategy", "date": "24 December 2026"},
});
