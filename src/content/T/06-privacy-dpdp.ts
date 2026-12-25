import { c } from '../schema';
export default c({
  title: "Privacy and the DPDP rules",
  depth: "conceptual",
  level: { da: 2 },
  understand: {
    what: "India's Digital Personal Data Protection Act 2023 and Rules 2025 govern digital personal data: notice, consent, purpose, security and people's rights.",
    why: "Data work uses personal data, and breaking these duties carries large penalties.",
    how: "Collect only what a stated purpose needs, record consent, let people access, correct and erase, protect it, report breaches, and treat anyone under 18 as needing verifiable parental consent.",
    when: "Before collecting or reusing data about people. The duties are phased: most apply to businesses from May 2027. The government has discussed bringing that date forward, so check it before you quote it.",
    misleads: "Removing names is not anonymisation: a few other fields can identify someone. This is a summary, not legal advice; check the current Gazette text.",
  },
  interview: [{ q: "You want to train on customer chats. What do you check?", weak: "The data is ours, so it is fine.",
    strong: "Whether the stated purpose and consent cover it, whether personal data can be removed or minimised, who can access it, retention and erasure requests, and I involve whoever owns privacy.",
    points: ["purpose and consent", "minimise", "rights and retention"] }],
  cards: [["Who is a Data Principal?", "The person the data is about."], ["Who is a Data Fiduciary?", "Whoever decides why and how it is processed."]],
  more: "The DPDP Act 2023 and DPDP Rules 2025 on the MeitY website.",
});
