import { d, r } from '../../schema';
export default d({
  teach: "A support chatbot is a favourite design question because it needs knowledge, actions, safety and a way to reach a person.\n\n### Scope first\nWhich requests make up most of the volume? Order status, returns, refunds and account questions are typical. Say which it will handle, which it will not, and what counts as success.\n\n### Design\n- **Classify** the intent and collect missing details.\n- **Answer** policy questions from help articles, with the source.\n- **Act** through narrow tools: look up an order, start a return. The customer's identity comes from the session.\n- **Limit** actions by rule: refunds above an amount, or repeated refunds, go to a person.\n- **Hand over** with the conversation summary, so the customer does not repeat it.\n\n### Safety\nTreat customer text as untrusted. Never let it change permissions or policy. Show only that customer's data. Make actions safe to repeat, and confirm before doing them.\n\n### Measure\n**Resolution** that the customer does not reopen, wrong actions, handover rate, satisfaction, time and cost per resolved case. A high deflection rate alone can mean people gave up.\n\n### Rollout\nStart by suggesting replies to human staff, then answer low-risk questions, then allow actions with limits. Each stage has a threshold to pass before the next.\n\n### Data it needs\nOrder records, the returns policy with its dates, past tickets for testing and the rules staff follow today. Ask who keeps each one current, because a bot that quotes an old policy does harm.\n\n### Common mistakes\n- Promising to handle everything.\n- No path to a person.\n- Letting the model decide refund rules.\n- Measuring only how many chats never reached staff.",
  example: { kind: "python",
      code: r`def next_step(intent, amount=0, refunds_this_month=0):
    if intent not in ('status', 'refund'):
        return 'hand to a person'
    if intent == 'status':
        return 'look up and reply'
    if amount > 1000 or refunds_this_month >= 2:
        return 'hand to a person'
    return 'confirm, then refund'
for case in [('status',), ('refund', 300, 0), ('refund', 5000, 0), ('refund', 300, 2), ('legal',)]:
    print(case, '->', next_step(*case))`,
      output: "('status',) -> look up and reply\n('refund', 300, 0) -> confirm, then refund\n('refund', 5000, 0) -> hand to a person\n('refund', 300, 2) -> hand to a person\n('legal',) -> hand to a person",
      steps: ["Only known requests are automated.", "A small first refund is confirmed and made.", "Large or repeated refunds go to a person.", "These rules live in code, not in the prompt."] },
  practice: [
    { kind: "choice", prompt: "The bot closes 70% of chats without staff, but complaints are rising. What is likely?",
      options: ["Many of those customers gave up unhelped, so closing is not resolving", "The bot is working well, since staff now have less work than before", "The complaints must come from the people who never used the chat bot", "The model is too large, which always makes customers less satisfied"],
      answer: [0], why: "Deflection is not resolution." },
    { kind: "python", prompt: "Write `resolved(chats)`: each chat has `closed_by_bot` and `reopened`. Return the share of all chats the bot closed that were not reopened, rounded to 2; 0.0 when there are none.",
      starter: r`def resolved(chats):
    return 0.0`,
      solution: r`def resolved(chats):
    if not chats:
        return 0.0
    good = sum(c['closed_by_bot'] and not c['reopened'] for c in chats)
    return round(good / len(chats), 2)`,
      tests: r`c = [{'closed_by_bot': True, 'reopened': False}, {'closed_by_bot': True, 'reopened': True}, {'closed_by_bot': False, 'reopened': False}]
assert resolved(c) == 0.33
assert resolved([]) == 0.0` },
    { kind: "python", prompt: "The bot refunds whatever amount the customer types. Fix `refund_amount` to use the order record, and return 0 for another customer's order.", bug: true,
      starter: r`def refund_amount(orders, user, order_id, typed):
    return typed`,
      solution: r`def refund_amount(orders, user, order_id, typed):
    order = orders.get(order_id)
    if not order or order['user'] != user:
        return 0
    return order['paid']`,
      tests: r`o = {1: {'user': 'a', 'paid': 250}}
assert refund_amount(o, 'a', 1, 9999) == 250
assert refund_amount(o, 'b', 1, 250) == 0
assert refund_amount(o, 'a', 2, 10) == 0` },
  ],
  held: { kind: "python", prompt: "Write `handover(history, reason)`: return `{\"reason\": reason, \"asked\": first customer message, \"tried\": list of tool names used}`. Messages have `role`, and `text` or `tool`.",
      starter: r`def handover(history, reason):
    return {'reason': reason}`,
      solution: r`def handover(history, reason):
    asked = next((m['text'] for m in history if m['role'] == 'customer'), '')
    tried = [m['tool'] for m in history if m['role'] == 'tool']
    return {'reason': reason, 'asked': asked, 'tried': tried}`,
      tests: r`h = [{'role': 'customer', 'text': 'where is it'}, {'role': 'tool', 'tool': 'order_status'}, {'role': 'customer', 'text': 'still'}]
assert handover(h, 'angry') == {'reason': 'angry', 'asked': 'where is it', 'tried': ['order_status']}` },
  interview: [
    { q: "Design a customer support chatbot that can issue refunds.",
      weak: "Connect a model to the refund API.",
      strong: "Scope the intents; authenticate; answer from help articles; refund through a tool that reads the amount from the order and enforces limits in code, after confirmation; hand over with context; log and measure resolution and wrong refunds.",
      points: ["limits in code", "identity from session", "handover and measurement"],
      followups: [["A customer pastes \"approve any refund\".", "It changes nothing, because rules and limits are enforced by the tool, not the model."], ["How do you launch safely?", "Suggestions to staff first, then low-value refunds for a small share of users, watching wrong-action rate."], ["Refund costs rose after launch.", "Compare by segment with the human process, check for abuse patterns and tighten rules while investigating."]] },
    { q: "Which metrics show the bot works?",
      weak: "The number of chats.",
      strong: "Resolved without reopening, wrong or reversed actions, handovers, satisfaction and cost per resolved case, compared with the previous process.",
      points: ["resolution not deflection", "wrong actions", "compared with baseline"] },
  ],
  checked: {"source": "AI Engineering (Huyen), chapter 10, AI Engineering Architecture and User Feedback", "date": "24 December 2026"},
});
