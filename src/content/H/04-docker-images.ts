import { c, r } from '../schema';
export default c({
  title: "Docker images",
  depth: "working",
  understand: {
    what: "A Dockerfile builds an image, layer by layer; a container is a running image.",
    why: "The same environment runs on your laptop and the server.",
    how: "Small base image, install dependencies before copying code so layers cache, run as a non-root user, add a .dockerignore.",
    when: "Anything deployed.",
    misleads: "Secrets copied into a layer stay in the image history even if deleted later.",
    code: r`FROM python:3.13-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0"]`,
  },
  practice: [
    { kind: "choice", prompt: "Which order makes rebuilds fastest after a code edit?", options: ["COPY requirements.txt, RUN pip install, COPY . .", "COPY . ., RUN pip install", "RUN pip install, COPY requirements.txt, COPY . ."], answer: [0], why: "The install layer is reused while the requirements file is unchanged." },
  ],
  interview: [{ q: "Your build takes ten minutes on every change. Why?", weak: "Docker is slow.",
    strong: "Code is probably copied before dependencies are installed, so every edit invalidates that layer. Copy the requirements file first, install, then copy code.",
    points: ["layer cache order", "dockerignore"] }],
  apply: [["Banking", "Identical builds for audit."], ["Manufacturing", "Running a model on a factory machine."], ["Education", "Same setup for every student."]],
  cards: [["Image against container?", "Template against running instance."], ["Where must secrets not go?", "Into image layers."]],
});
