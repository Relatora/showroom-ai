# ADR-006: Run the online demo entirely in the visitor's browser

- **Status:** Accepted
- **Date:** 2026-12-30

## Context

People want to click around Showroom AI without installing it. The full stack needs PostgreSQL
with pgvector, Redis, a queue worker, object storage and a 7B model. Hosting that means a monthly
bill, upkeep, and strangers running up model usage. The demo has to cost nothing to keep online.

## Decision

**A second entry point puts a server in the browser.** `resources/js/demo` mounts the same Inertia
pages as `app.ts`, but gives Inertia an HTTP client that answers from sample data in the page. The
real app doesn't load any of it, and none of the real pages or components changed for it.

**Rules run; only the model is recorded.** Lead access, stage moves, stale leads, filters, sorting
and the dashboard's numbers are written again in TypeScript and run live. What the assistant says
is played back from `data/recordings.json`. A question or a customer with no recording gets a plain
"not in this demo", never an invented answer.

**The recordings are the model's own words, unedited, and picked.** The overnight test drive
answer is copied from a run of the full app, the one in the screens video. The other answers, the
matches and the email came from the same model (`qwen2.5:7b`) with the app's prompts and settings,
called directly, with a copy of the hybrid search choosing the passages. Several runs were made
and the ones that got a fact wrong, such as a stock number, were left out. So the demo shows what
good output looks like, not how often it happens. `evals/results.md` is the place for that. The
matches and the email were recorded with the customer still at Appointment set, one stage before
where the tour leaves them.

**The dealership comes from the seeders.** `php artisan showroom:demo-export` writes
`data/dealership.json` from a freshly seeded database. Dates are moved forward by the days since
the export, so the week on screen is always this one.

**The tour points at the next thing to press.** Four steps, each finished by doing it, and a bubble
on the log-in page. `?theme=light` or `?theme=dark` opens the demo in the mode the visitor came
from.

## Consequences

- Hosting is a folder of static files (`npm run demo:build` writes `dist-demo/`), and one visitor
  can't affect another.
- Controllers and API resources exist twice. A change to a page's props has to be made in
  `resources/js/demo/pages.ts` too. `npm run demo:test` compares it with props saved from the real
  controllers.
- A new export means new recordings and new saved props, because the seeders give out different
  people, cars and ids each time. `npm run demo:test` fails if they don't belong together.
- The tour itself has no browser test in the repo yet.
- `resources/js/demo/generated` is a committed copy of Wayfinder's output, because the demo is built
  where there's no PHP. When a route changes, copy it over from `resources/js/{actions,routes}`.
- Only what's been recorded can be asked: four questions, and matches and an email for one
  customer.
- Changes a visitor makes stay in their browser until midnight or **Start over**.

## Alternatives considered

- **Host the full stack:** the real thing, but a monthly bill and an open door to the model.
- **A video:** already there, but nobody can click around in it.
- **Mock the pages from screenshots:** cheap, but it wouldn't be the app.
