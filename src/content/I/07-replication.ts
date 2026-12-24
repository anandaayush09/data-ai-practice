import { c } from '../schema';
export default c({
  title: "Replication",
  depth: "awareness",
  understand: {
    what: "Keeping copies of data on several machines, for availability and read capacity. Copies may lag behind the primary.",
  },
  interview: [{ q: "Why might a user not see their own update?", weak: "A bug in the app.",
    strong: "The read went to a replica that had not caught up; read from the primary after writes.",
    points: ["replication lag"] }],
  cards: [["Sharding against replication?", "Splitting data against copying it."]],
  more: "Designing Data-Intensive Applications.",
});
