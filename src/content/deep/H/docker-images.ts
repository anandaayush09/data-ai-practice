import { d, r } from '../../schema';
export default d({
  teach: "A **Dockerfile** is a recipe. Building it gives an **image**, a read-only package of your code and everything it needs. A running image is a **container**.\n\n### Layers and the cache\nEach instruction creates a layer, and unchanged layers are reused. When one layer changes, **it and every layer after it** are rebuilt. So put what changes rarely first: the base image, then the dependency file and install, then your code.\n\n### Small and safe\n- Start from a **slim** base image.\n- Use a `.dockerignore` so that data, `.env` files, `.git` and local environments are not copied in.\n- Use a **multi-stage** build: compile in one stage, copy only the result into the final one.\n- Run as a user other than root.\n- Pin versions of the base image and packages, so a rebuild gives the same thing.\n\n### Secrets\nAnything copied or set during the build can stay in the image history, even if a later step deletes it. Supply secrets when the container runs, or use the build's secret mount.\n\n### State\nA container is disposable. Files written inside it are lost when it is replaced, so keep data in a database or a volume.\n\n### Debugging\nRead the build output to see which step failed. For a container that exits, read its logs and check the command and environment. Listen on `0.0.0.0` inside the container, not only `127.0.0.1`, or nothing outside can reach it.\n\n### Common mistakes\n- Copying all code before installing dependencies.\n- A huge image with build tools left in.\n- Keys baked into a layer.\n- Relying on the `latest` tag.",
  example: { kind: "python",
      code: r`steps = [('FROM python:3.13-slim', None), ('COPY requirements.txt .', 'requirements'),
         ('RUN pip install -r requirements.txt', None), ('COPY . .', 'code')]
def build(changed):
    stale = False
    for text, reads in steps:
        stale = stale or reads in changed
        print('  rebuild' if stale else '  cached ', text)
print('after a code edit:')
build({'code'})
print('after a new package:')
build({'requirements', 'code'})`,
      output: "after a code edit:\n  cached  FROM python:3.13-slim\n  cached  COPY requirements.txt .\n  cached  RUN pip install -r requirements.txt\n  rebuild COPY . .\nafter a new package:\n  cached  FROM python:3.13-slim\n  rebuild COPY requirements.txt .\n  rebuild RUN pip install -r requirements.txt\n  rebuild COPY . .",
      steps: ["Each step may read some files.", "Once one step is stale, all later steps are too.", "A code edit reuses the slow install.", "A new package forces the install to run again."] },
  practice: [
    { kind: "choice", prompt: "What is wrong with copying a key file in, using it, then deleting it in a later step?",
      options: ["The key stays in the earlier layer, so anyone with the image can read it", "The delete step fails, because files copied in can never be removed again", "The image will not start, since a file that it expects has gone missing", "The build becomes slower, because deleting a file empties the whole cache"],
      answer: [0], why: "Layers keep history." },
    { kind: "python", prompt: "Write `rebuilt(steps, changed)`: `steps` is a list of `(name, inputs)` where inputs is a set of files. Return the names from the first step that reads a changed file onward.",
      starter: r`def rebuilt(steps, changed):
    return [n for n, i in steps if i & changed]`,
      solution: r`def rebuilt(steps, changed):
    for k, (_, inputs) in enumerate(steps):
        if inputs & changed:
            return [n for n, _ in steps[k:]]
    return []`,
      tests: r`s = [('base', set()), ('deps', {'req'}), ('install', set()), ('code', {'app'})]
assert rebuilt(s, {'app'}) == ['code']
assert rebuilt(s, {'req'}) == ['deps', 'install', 'code']
assert rebuilt(s, {'readme'}) == []` },
    { kind: "python", prompt: "This ignore rule lets secrets into the image. Fix `included` to leave out names that are `.env`, start with `.env.`, or end with `.pem`.", bug: true,
      starter: r`def included(files):
    return [f for f in files if f != '.env']`,
      solution: r`def included(files):
    def secret(f):
        name = f.rsplit('/', 1)[-1]
        return name == '.env' or name.startswith('.env.') or name.endswith('.pem')
    return [f for f in files if not secret(f)]`,
      tests: r`f = ['app.py', '.env', '.env.prod', 'keys/a.pem', 'config/.env', 'envy.py']
assert included(f) == ['app.py', 'envy.py']` },
  ],
  held: { kind: "python", prompt: "Write `order(steps)`: each step is `(name, changes_per_week)`. Return names with the least often changed first, keeping the given order for ties.",
      starter: r`def order(steps):
    return [n for n, _ in steps]`,
      solution: r`def order(steps):
    return [n for n, _ in sorted(steps, key=lambda s: s[1])]`,
      tests: r`assert order([('code', 50), ('base', 0), ('deps', 1)]) == ['base', 'deps', 'code']
assert order([('a', 1), ('b', 1)]) == ['a', 'b']` },
  interview: [
    { q: "Your image is 3 GB. How do you make it smaller?",
      weak: "Compress it.",
      strong: "Look at layer sizes, use a slim base and a multi-stage build, leave out build tools, caches, data and models that can be fetched or mounted, and clean within the same step that created files.",
      points: ["inspect layers", "slim base and multi-stage", "exclude data and caches"],
      followups: [["A model file makes up most of it.", "Decide between baking it in for reproducibility and pulling it at start or mounting it, weighing start time and size."], ["Deleting files did not help.", "Deletion in a later layer does not shrink earlier ones; remove them in the same instruction or use another stage."], ["Why does size matter?", "Slower pushes, deploys and scale-up, more storage and more software to patch."]] },
    { q: "Image against container?",
      weak: "They are the same.",
      strong: "An image is the built, read-only package; a container is a running instance of it with its own writable layer that disappears with it.",
      points: ["built package", "running instance"] },
  ],
  checked: {"source": "Docker documentation: Build cache", "url": "https://docs.docker.com/build/cache/", "date": "24 December 2026"},
});
