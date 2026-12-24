import { c } from '../schema';
export default c({
  title: "Message queues",
  depth: "conceptual",
  understand: {
    what: "A buffer between producers and consumers.",
    why: "It absorbs spikes and decouples services.",
    how: "Producers publish; consumers acknowledge; failures retry and end in a dead-letter queue.",
    when: "Work that can happen later.",
    misleads: "Most queues deliver at least once, so consumers must tolerate repeats. A growing backlog is a warning.",
  },
  interview: [{ q: "What if a consumer crashes mid-task?", weak: "The message is lost.",
    strong: "If it had not acknowledged, the message is redelivered, so the handler must be idempotent; repeated failures go to a dead-letter queue.",
    points: ["acknowledgement", "idempotency", "dead letter"] }],
  cards: [["At-least-once means?", "A message may arrive more than once."], ["What shows consumers are too slow?", "Growing queue length."]],
  more: "Designing Data-Intensive Applications.",
});
