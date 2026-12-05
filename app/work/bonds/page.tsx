import Link from "next/link";
import BondsDiagram from "@/components/bonds-diagram";

export const metadata = {
  title: "Bond investing, end to end | Shaurya Nayyar",
  description:
    "Designing and building bond investing at ZFunds on Grip Connect: catalogue sync, KYC, checkout, payment webhooks, portfolio and selling.",
};

const stats = [
  { value: "Sep–Dec", label: "first commit to launch, 2026" },
  { value: "3", label: "platforms from one build: web, iOS, Android" },
  { value: "0", label: "pages that wait on the vendor, so browsing stays fast" },
  { value: "1h", label: "oldest the catalogue data can be, synced every hour" },
];

const problems = [
  {
    title: "The vendor is slow, rate-limited and can't filter",
    problem:
      "Calling the vendor on every page view would make browsing slow and tie it to the vendor's limits and uptime.",
    decision:
      "An hourly cron copies the catalogue, prices and payout schedules into our own Postgres. Every list, filter and bond page is one SQL query. Our own columns (admin approval, listing, AI-read charts) sit outside the ones the sync may overwrite, so they survive every refresh.",
    tradeoff:
      "Data can be up to an hour old. That is fine for browsing, because checkout prices the order at Grip again. If a sync call fails, we keep the last good value instead of writing a gap.",
  },
  {
    title: "Double clicks must not buy twice",
    problem:
      "A customer double-clicks Pay, opens two tabs, or an advisor and client press it at the same time. Each could create its own cart at the vendor.",
    decision:
      "Checkout locks the cart row, then calls Grip inside the lock. The second request waits, sees the live Grip cart and reuses it. Every Grip cart request also carries an idempotency key, so if our save fails after Grip created the cart, the retry gets the same cart back.",
    tradeoff:
      "The lock covers only the step that creates the order, so normal traffic never waits on it.",
  },
  {
    title: "Webhooks repeat, arrive late or out of order",
    problem:
      "Grip reports payments and orders by webhook. Delivery is at least once and unordered, so the same event can come twice, and an order event can beat its cart event.",
    decision:
      "Each handler locks the row and applies a status only if it moves forward. Repeats and stale events change nothing. Events go out only after the transaction commits, so nothing reacts to a change that rolled back.",
    tradeoff:
      "Webhooks are the fast path, not the only one. If one never arrives, the status page and scheduled checks ask Grip directly and bring the state up to date.",
  },
  {
    title: "Two KYCs, without asking the vendor every time",
    problem:
      "A customer needs our own mutual fund KYC first, then Grip's KYC. Checking Grip on every page would be slow and would hit its limits.",
    decision:
      "One gate call returns a single phase word, like open or kyc_pending, and the button follows it. It answers from our own records first and only asks Grip for someone halfway through KYC. KYC webhooks and the gate both write the result forward only, so a late event cannot undo a finished KYC.",
    tradeoff:
      "Final answers like blocked come back as normal responses with a clear message. Only real outages are errors with a retry button.",
  },
];

const next = [
  "Read from your own copy of vendor data. Call the vendor only to change something.",
  "Make every step that moves money safe to repeat.",
  "Let a status only move forward, so it doesn't matter what order events arrive in.",
  "Treat webhooks as the fast path, and keep a way to check the truth directly.",
];

const stack = ["Node.js", "NestJS", "Prisma", "PostgreSQL", "Express", "FastAPI", "Redis", "DynamoDB", "Next.js", "React Native"];

export default function BondsCaseStudy() {
  return (
    <main className="mx-auto max-w-page px-4 sm:px-8">
      <section className="pb-14 pt-12 sm:pt-20">
        <Link href="/#work" className="text-sm font-medium text-muted hover:text-ink">
          &larr; Back to work
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:items-end">
          <div>
            <span className="inline-block rounded-md bg-zfunds/15 px-2 py-0.5 font-mono text-sm font-semibold text-zfunds">
              zfunds / bonds
            </span>
            <h1 className="display mt-4 text-5xl font-extrabold leading-none sm:text-7xl">
              Bond investing, end to end
            </h1>
            <p className="mt-6 max-w-[40rem] text-lg leading-relaxed">
              Built ZFunds&apos; bond investing product from design to launch.
              Customers browse bonds, finish KYC, pay, track their payouts and sell, on web and
              both mobile apps. Underneath, it runs on Grip Connect, a bond marketplace that
              owns the bonds, the KYC and the payment. We own the experience.
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
            {stats.map((s) => (
              <div key={s.label} className="border-t-2 border-zfunds pt-2">
                <dt className="sr-only">{s.label}</dt>
                <dd className="display text-4xl font-extrabold leading-none">{s.value}</dd>
                <dd className="mt-1 text-sm text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="pb-16">
        <h2 className="display mb-6 text-3xl font-extrabold leading-none sm:text-4xl">The architecture</h2>
        <BondsDiagram />
      </section>

      <section className="pb-16">
        <h2 className="display mb-8 text-3xl font-extrabold leading-none sm:text-4xl">Four hard problems</h2>
        <ol className="space-y-6">
          {problems.map((p, i) => (
            <li key={p.title} className="grid gap-6 rounded-3xl border border-rule bg-surface p-6 sm:p-10 lg:grid-cols-[16rem_1fr] lg:gap-12">
              <div>
                <span className="font-mono text-sm font-semibold text-zfunds">problem {i + 1}</span>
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
          <h2 className="display mb-6 text-3xl font-extrabold leading-none sm:text-4xl">Principles that carried the build</h2>
          <ul className="space-y-4 leading-relaxed text-ink/85">
            {next.map((n) => (
              <li key={n} className="border-l-[3px] border-zfunds/40 pl-4">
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
          <p className="mt-6 text-sm text-muted">
            Simplified for a public page. No proprietary code or internal details are shown.
          </p>
          <Link
            href="/#contact"
            className="mt-6 inline-block rounded-full bg-ink px-6 py-3 font-medium text-bg transition-transform hover:-translate-y-0.5"
          >
            Get in touch
          </Link>
        </div>
      </section>
    </main>
  );
}
