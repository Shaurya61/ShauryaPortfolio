import Link from "next/link";
import SaysoDiagram from "@/components/sayso-diagram";
import { featuredProject as project } from "@/lib/data";

export const metadata = {
  title: "Sayso: feedback forms with an AI analyst | Shaurya Nayyar",
  description:
    "How Sayso answers questions about form responses with RAG: hybrid pgvector and full-text search, exact SQL statistics, and quotes checked word for word.",
};

const stats = [
  { value: "15", label: "field types, with themes and AI form drafts" },
  { value: "10k", label: "responses in the load test, each tab still fast" },
  { value: "1.4s", label: "to export 10,000 responses as CSV" },
  { value: "0", label: "quotes shown that don't exist word for word" },
];

const problems = [
  {
    title: "AI answers that can't invent quotes",
    problem:
      "Language models paraphrase and sometimes make up evidence. For feedback, a fake customer quote is worse than no answer.",
    decision:
      "The model returns its answer as JSON with numbered citations. Before anything is shown, each citation must point to a real response, and each quote must appear in it word for word. Anything that fails is dropped, so a highlight on screen is always real.",
    tradeoff:
      "Some correct answers lose a citation when the model rewords a quote. Showing less beats showing something false.",
  },
  {
    title: "Numbers the model can't get wrong",
    problem:
      "Asked \"how many people rated us 5?\", a model counts badly, especially across hundreds of responses.",
    decision:
      "Exact statistics (counts, averages, NPS, rankings) come from SQL aggregates and go into the prompt as a digest. The model explains the numbers but never computes them.",
    tradeoff:
      "Each question runs a few SQL queries first, which is cheap next to the model call.",
  },
  {
    title: "Finding the right responses to read",
    problem:
      "Vector search finds paraphrases but misses exact terms like a product name. Keyword search does the opposite.",
    decision:
      "Hybrid search: the 30 closest responses by pgvector and the 30 best by Postgres full-text search, merged with reciprocal rank fusion, keeping the top 15. Small forms skip search and send every response.",
    tradeoff:
      "Two queries instead of one, both indexed (HNSW and GIN), so it stays fast.",
  },
  {
    title: "Staying fast at 10,000 responses",
    problem:
      "Summaries, dashboards and exports that load every response get slower with each new one.",
    decision:
      "Summaries and the dashboard use SQL aggregates only. The responses tab is paginated and searchable. CSV export streams in batches of 2,000 with keyset pagination.",
    tradeoff:
      "Load-tested with 10,000 responses: each tab stays around 50 to 100 KB of HTML, and a full export takes about 1.4 seconds.",
  },
];

const next = [
  "Log tokens, latency and cost for every AI call, to measure before optimising.",
  "An eval set of 30 to 50 questions with expected facts, so prompt changes can't quietly get worse.",
  "Move embeddings and insights to a background queue, off the request path.",
  "Cache repeated questions, exactly and by meaning.",
];

const stack = ["Next.js 14", "TypeScript", "PostgreSQL", "pgvector", "Drizzle ORM", "Gemini API", "NextAuth", "Tailwind CSS"];

export default function SaysoCaseStudy() {
  return (
    <main className="mx-auto max-w-page px-4 sm:px-8">
      <section className="pb-14 pt-12 sm:pt-20">
        <Link href="/#projects" className="text-sm font-medium text-muted hover:text-ink">
          &larr; Back to projects
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
          <div>
            <span className="inline-block rounded-md bg-sayso/15 px-2 py-0.5 font-mono text-sm font-semibold text-sayso">
              sayso
            </span>
            <h1 className="display mt-4 text-5xl font-extrabold leading-none sm:text-7xl">
              Feedback forms that answer back
            </h1>
            <p className="mt-6 max-w-[40rem] text-lg leading-relaxed">
              Build a form, or describe it in a sentence and let AI draft it. Share the link.
              Then ask questions about the responses, and get answers backed by the exact
              customer quotes they came from. Designed, built and run from the first commit.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 font-medium">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-sayso px-6 py-3 text-bg transition-transform hover:-translate-y-0.5"
              >
                Try Sayso
              </a>
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-rule px-6 py-3 transition-colors hover:border-ink"
              >
                View source
              </a>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {stats.map((s) => (
              <div key={s.label} className="border-t-2 border-sayso pt-2">
                <dt className="sr-only">{s.label}</dt>
                <dd className="display text-4xl font-extrabold leading-none">{s.value}</dd>
                <dd className="mt-1 text-sm text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pb-16">
        <h2 className="display mb-6 text-3xl font-extrabold leading-none sm:text-4xl">How Ask AI answers</h2>
        <SaysoDiagram />
      </section>

      <section className="pb-16">
        <h2 className="display mb-8 text-3xl font-extrabold leading-none sm:text-4xl">Four hard problems</h2>
        <ol className="space-y-6">
          {problems.map((p, i) => (
            <li key={p.title} className="grid gap-6 rounded-3xl border border-rule bg-surface p-6 sm:p-10 lg:grid-cols-[16rem_1fr] lg:gap-12">
              <div>
                <span className="font-mono text-sm font-semibold text-sayso">problem {i + 1}</span>
                <h3 className="display mt-3 text-2xl font-bold leading-tight">{p.title}</h3>
              </div>
              <dl className="space-y-4 leading-relaxed text-ink/85">
                <div>
                  <dt className="font-semibold text-ink">The problem</dt>
                  <dd>{p.problem}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">What was built</dt>
                  <dd>{p.decision}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-ink">The trade-off</dt>
                  <dd>{p.tradeoff}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-10 pb-20 lg:grid-cols-2">
        <div>
          <h2 className="display mb-6 text-3xl font-extrabold leading-none sm:text-4xl">What comes next</h2>
          <ul className="space-y-4 leading-relaxed text-ink/85">
            {next.map((n) => (
              <li key={n} className="border-l-[3px] border-sayso/40 pl-4">
                {n}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="display mb-6 text-3xl font-extrabold leading-none sm:text-4xl">Stack</h2>
          <ul className="flex flex-wrap gap-2 font-mono text-sm">
            {stack.map((t) => (
              <li key={t} className="rounded-md border border-rule px-2.5 py-1">
                {t}
              </li>
            ))}
          </ul>
          <Link
            href="/#contact"
            className="mt-8 inline-block rounded-full bg-ink px-6 py-3 font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            Get in touch
          </Link>
        </div>
      </section>
    </main>
  );
}
