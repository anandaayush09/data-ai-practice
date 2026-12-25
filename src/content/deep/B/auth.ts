import { d, r } from '../../schema';
export default d({
  teach: "**Authentication** asks who you are. **Authorisation** asks what you may do. Passing the first says nothing about the second.\n\n### Passwords\nNever store them or encrypt them. Store a **slow, salted hash** made for passwords, such as Argon2id or bcrypt. A salt gives each password a different hash; slowness makes guessing expensive. Plain SHA-256 is fast, which is the wrong property here.\n\n### Sessions and tokens\n- A **session id** is a random value in a cookie; the server keeps the state and can delete it at once.\n- A **signed token** such as a JWT carries claims the server can check without a lookup. It is signed, not secret, and hard to revoke, so keep it short-lived.\n\nCheck the signature, the expiry and the intended audience, and fix the allowed algorithm in your code.\n\n### Authorisation\nCheck on **every request**, on the server, for the **specific object**: does this user own order 42? Changing an id in the address to read someone else's data is a very common flaw. Refuse by default.\n\n### Transport and storage\nUse HTTPS. Mark cookies `HttpOnly`, `Secure` and `SameSite`. Limit login attempts.\n\n### Signing in with another provider\nOAuth 2 lets an application act for a user without seeing their password, and OpenID Connect adds identity on top, which is what a button such as sign in with Google uses. Use a tested library for both. Check where the provider redirects to, and keep client secrets on the server, never in browser or mobile code.\n\n### Common mistakes\n- Checking login but not ownership.\n- Putting secrets inside a token.\n- Tokens that never expire.\n- Hiding a button and calling it access control.",
  example: { kind: "python",
      code: r`import base64, hashlib, hmac, json
KEY = b'server-secret'
def sign(claims):
    body = base64.urlsafe_b64encode(json.dumps(claims).encode()).decode()
    mac = hmac.new(KEY, body.encode(), hashlib.sha256).hexdigest()
    return f'{body}.{mac}'
def read(token):
    body, mac = token.split('.')
    good = hmac.new(KEY, body.encode(), hashlib.sha256).hexdigest()
    return json.loads(base64.urlsafe_b64decode(body)) if hmac.compare_digest(mac, good) else None
token = sign({'user': 'asha', 'role': 'staff'})
print('readable by anyone:', base64.urlsafe_b64decode(token.split('.')[0]).decode())
forged = base64.urlsafe_b64encode(b'{"user": "asha", "role": "admin"}').decode() + '.' + token.split('.')[1]
print('genuine:', read(token))
print('forged :', read(forged))`,
      output: "readable by anyone: {\"user\": \"asha\", \"role\": \"staff\"}\ngenuine: {'user': 'asha', 'role': 'staff'}\nforged : None",
      steps: ["A signature is made from the claims and a server secret.", "The claims are only encoded, so anyone can read them.", "The genuine token verifies.", "Changing the role breaks the signature."] },
  practice: [
    { kind: "choice", prompt: "How should passwords be stored?",
      options: ["As a salted hash from a slow function made for passwords, like bcrypt", "Encrypted with one key, so that support staff can recover them later", "As a SHA-256 hash, since it is very fast and widely supported already", "In plain text in a table that only the administrators are able to read"],
      answer: [0], why: "Slow and salted, never reversible." },
    { kind: "python", prompt: "Write `check(claims, now, audience)`: true only when `claims[\"exp\"]` is after `now` and `claims[\"aud\"]` equals `audience`. Missing fields are false.",
      starter: r`def check(claims, now, audience):
    return True`,
      solution: r`def check(claims, now, audience):
    return claims.get('exp', 0) > now and claims.get('aud') == audience`,
      tests: r`assert check({'exp': 10, 'aud': 'api'}, 5, 'api')
assert not check({'exp': 10, 'aud': 'api'}, 10, 'api')
assert not check({'exp': 10, 'aud': 'web'}, 5, 'api')
assert not check({}, 5, 'api')` },
    { kind: "python", prompt: "Any signed-in user can read any invoice by changing the number. Fix `get_invoice`; return `None` when it is not theirs.", bug: true,
      starter: r`def get_invoice(invoices, user, invoice_id):
    if user is None:
        return None
    return invoices.get(invoice_id)`,
      solution: r`def get_invoice(invoices, user, invoice_id):
    inv = invoices.get(invoice_id)
    if user is None or inv is None or inv['owner'] != user:
        return None
    return inv`,
      tests: r`inv = {1: {'owner': 'a'}, 2: {'owner': 'b'}}
assert get_invoice(inv, 'a', 1) == {'owner': 'a'}
assert get_invoice(inv, 'a', 2) is None
assert get_invoice(inv, None, 1) is None
assert get_invoice(inv, 'a', 3) is None` },
  ],
  held: { kind: "python", prompt: "Write `active(session, now, idle)`: false if the session is revoked, past `expires`, or unused for more than `idle` since `last_seen`.",
      starter: r`def active(session, now, idle):
    return True`,
      solution: r`def active(session, now, idle):
    return (not session['revoked'] and now < session['expires']
            and now - session['last_seen'] <= idle)`,
      tests: r`s = {'revoked': False, 'expires': 100, 'last_seen': 50}
assert active(s, 60, 15)
assert not active(s, 70, 15)
assert not active(s, 100, 500)
assert not active({**s, 'revoked': True}, 60, 15)` },
  interview: [
    { q: "A user changes an id in the URL and sees another customer's order. What went wrong?",
      weak: "The id was too easy to guess.",
      strong: "The server authenticated the user but did not check ownership of that object. I check on every request, filter queries by the signed-in user and add a test with two accounts.",
      points: ["missing object-level authorisation", "filter by the session user", "two-account test"],
      followups: [["Would random ids fix it?", "They make guessing harder but ids leak through links and logs, so the ownership check is still needed."], ["How do you find other places like it?", "Review every route that takes an id and test each with another user's token."], ["What do you do after finding it in production?", "Fix it, check the logs for who accessed what, and follow the company's incident and notification rules."]] },
    { q: "Session cookie or JWT for a web app?",
      weak: "JWT is always better.",
      strong: "A server session is simple and can be revoked at once, which suits most web apps. A short-lived signed token helps when several services must verify without a shared store.",
      points: ["revocation", "stateless verification"] },
  ],
  checked: {"source": "OWASP Cheat Sheets: Authorization and Password Storage", "url": "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html", "date": "24 December 2026"},
});
