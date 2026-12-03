import type { ConceptLesson } from "../types";

export const LESSONS: ConceptLesson[] = [
  {
    id: "quiz-rag",
    title: "RAG pipelines, in plain language",
    minutes: 6,
    summary:
      "Retrieval-Augmented Generation answers a question by first finding relevant passages from your own documents, then asking a model to answer using only those passages.",
    points: [
      "Ingest: clean documents and split them into chunks small enough to be precise, with overlap so sentences aren't cut in half.",
      "Embed & store: turn each chunk into a vector and store it in a vector database for fast similarity search.",
      "Retrieve & rerank: fetch the top candidates for the question, then reorder them with a stronger (slower) model.",
      "Generate with grounding: the model receives the question plus retrieved chunks and is told to cite or abstain when unsure.",
      "Evaluate: keep a small question set with expected answers, and measure retrieval hit-rate and answer faithfulness after every change.",
    ],
    diagram: [
      "Documents → chunk → embed → vector store",
      "Question → embed → retrieve top-k → rerank → prompt + context → answer + citations",
    ],
    questions: [
      {
        id: "rag-q1",
        prompt: "What is the main job of the retrieval step in a RAG pipeline?",
        options: [
          "To fine-tune the language model on new documents",
          "To find the most relevant passages before the model answers",
          "To compress the model so it runs faster",
          "To translate the user's question into English",
        ],
        correct: 1,
        explanation:
          "Retrieval narrows the context the model sees. Fine-tuning is a different (and often slower) way to inject knowledge.",
      },
      {
        id: "rag-q2",
        prompt: "Your assistant gives confident answers that aren't in any document. What is the most direct fix to try first?",
        options: [
          "Increase the model's temperature",
          "Add more unrelated documents to the index",
          "Require citations and allow the model to abstain when context is weak",
          "Remove chunk overlap so chunks are smaller",
        ],
        correct: 2,
        explanation:
          "Grounding the answer in citations, plus an explicit 'I don't know' path, directly targets unsupported answers before you tune retrieval.",
      },
      {
        id: "rag-q3",
        prompt: "Why does chunk overlap matter?",
        options: [
          "It makes the index smaller",
          "It keeps sentences that span a boundary retrievable",
          "It replaces the need for reranking",
          "It encrypts the embeddings",
        ],
        correct: 1,
        explanation:
          "Overlap preserves context across chunk boundaries, so a key sentence isn't split into two less useful pieces.",
      },
    ],
  },
  {
    id: "quiz-rsc",
    title: "React Server Components, in plain language",
    minutes: 5,
    summary:
      "React Server Components render on the server and send a description of the UI (not a JavaScript bundle) to the browser. Client Components are the interactive parts that still ship JavaScript.",
    points: [
      "Server Components can read data and secrets directly, and their code never ships to the browser.",
      "Client Components use hooks and browser APIs; they are marked with 'use client'.",
      "Props crossing the boundary must be serialisable — you can pass data, not functions.",
      "Streaming lets the server send ready parts of the page while slower parts finish.",
      "RSC is not a replacement for caching or a CDN; it changes where rendering happens, not whether data is fresh.",
    ],
    diagram: [
      "Request → Server Component tree → streamed UI payload → browser",
      "Interactive island ('use client') → hydrated with its own JS bundle",
    ],
    questions: [
      {
        id: "rsc-q1",
        prompt: "Which component type can safely read a database directly?",
        options: ["Client Component", "Server Component", "Both equally", "Neither — only API routes"],
        correct: 1,
        explanation:
          "Server Components execute on the server, so their code and credentials never reach the browser.",
      },
      {
        id: "rsc-q2",
        prompt: "What happens if you pass an onClick handler from a Server Component to a Client Component as a prop?",
        options: [
          "It works, but is slower",
          "It is silently ignored",
          "It fails, because functions are not serialisable across the boundary",
          "It is converted into a string",
        ],
        correct: 2,
        explanation:
          "Props must be serialisable. Event handlers belong inside the Client Component, not passed across the server/client boundary.",
      },
      {
        id: "rsc-q3",
        prompt: "A dashboard feels slow because one panel queries a slow service. What does streaming help with?",
        options: [
          "It makes the slow query faster",
          "It lets the rest of the page render before the slow panel finishes",
          "It removes the need for loading states",
          "It caches the query automatically",
        ],
        correct: 1,
        explanation:
          "Streaming improves perceived performance: fast sections arrive first, and the slow part arrives when ready (usually inside Suspense).",
      },
    ],
  },
  {
    id: "quiz-llm",
    title: "LLM prompting fundamentals",
    minutes: 5,
    summary:
      "A prompt is a specification. Reliable AI features come from clear instructions, structured outputs, and an evaluation set you can rerun.",
    points: [
      "State the task, the audience, and the output format explicitly.",
      "Use few-shot examples when the format is subtle; they beat adjectives like 'professional'.",
      "Ask for structured output (JSON) and validate it — models occasionally drift.",
      "Lower temperature for extraction and classification; higher for brainstorming.",
      "Keep a fixed test set and compare prompts against it instead of judging single outputs.",
    ],
    questions: [
      {
        id: "llm-q1",
        prompt: "You need consistent JSON from a model for an API. Which change helps most?",
        options: [
          "Add 'be creative' to the prompt",
          "Raise the temperature",
          "Specify a schema and validate the output",
          "Make the prompt longer with unrelated context",
        ],
        correct: 2,
        explanation:
          "A schema plus validation catches drift; temperature and creativity push away from consistency.",
      },
      {
        id: "llm-q2",
        prompt: "What is the most reliable way to know whether a new prompt is better?",
        options: [
          "Try it once and read the answer",
          "Run it on a fixed evaluation set and compare scores",
          "Ask the model if it is confident",
          "Use the longest prompt possible",
        ],
        correct: 1,
        explanation:
          "Evaluation sets make prompt changes measurable instead of anecdotal.",
      },
    ],
  },
  {
    id: "quiz-sysdesign",
    title: "System design essentials",
    minutes: 6,
    summary:
      "Design interviews test whether you can turn an ambiguous problem into components, trade-offs and a plan that survives follow-up questions.",
    points: [
      "Clarify: users, core actions, scale, and what is out of scope.",
      "Estimate: rough requests per second and storage; order-of-magnitude is enough.",
      "Sketch: client, API, services, data stores, queues, and the read/write path.",
      "Trade-offs: name what you optimise for (latency, consistency, cost) and what you accept.",
      "Failure: say what happens when a dependency is slow or down.",
    ],
    questions: [
      {
        id: "sd-q1",
        prompt: "What should you do first in a system design interview?",
        options: [
          "Draw the database schema",
          "Clarify requirements and scale assumptions",
          "Pick a cloud provider",
          "Write pseudocode",
        ],
        correct: 1,
        explanation:
          "Requirements and scale assumptions determine every later choice; sketching first usually leads to rework.",
      },
      {
        id: "sd-q2",
        prompt: "A read-heavy feed needs to serve 50k requests per second. Which is the most direct first lever?",
        options: [
          "Sharding the primary database",
          "Adding a cache in front of the read path",
          "Switching to a different programming language",
          "Increasing write batch size",
        ],
        correct: 1,
        explanation:
          "Caching addresses read volume directly and cheaply; sharding is a heavier step you justify with data.",
      },
    ],
  },
];

export const lessonById = (id?: string) => LESSONS.find((l) => l.id === id);
