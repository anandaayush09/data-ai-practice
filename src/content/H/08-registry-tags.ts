import { c } from '../schema';
export default c({
  title: "Registry and tags",
  depth: "conceptual",
  understand: {
    what: "A registry stores images; a tag names a version.",
    why: "You must know exactly what is running.",
    how: "Tag with the commit id or a version, never rely only on latest, and deploy by digest where it matters.",
    when: "Every image you deploy.",
    misleads: "latest is just a tag that moves; two servers can run different code under it.",
  },
  interview: [{ q: "Why not deploy latest?", weak: "It is fine.",
    strong: "It is mutable, so I cannot tell what is running or roll back reliably. I tag by commit and keep previous images.",
    points: ["mutable tag", "traceability and rollback"] }],
  cards: [["What is a digest?", "A content hash that identifies an exact image."], ["A useful tag?", "The git commit id."]],
});
