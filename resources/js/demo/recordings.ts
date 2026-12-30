import recorded from './data/recordings.json';
import { canSee, pagesFor } from './pages';
import { current, currentUser, sinceExport } from './server';
import { complete } from './state';
import type { Dealership } from './types';

/**
 * The one part of the demo that can't run in a browser is the language model, so what it said is
 * played back. Every word here came out of the model (see ADR-006 for how it was recorded), and
 * anything that wasn't recorded gets a plain "not in this demo" instead of a made-up answer.
 */

/** A passage the model was given: a section of a document, or a note from a lead's timeline. */
type Passage =
    | { chunk: number }
    | { lead: number; type: 'activity'; heading: string; content: string };

type Recorded = {
    answers: {
        question: string;
        /** Set when a passage is about someone's own lead, so nobody else is shown it. */
        user?: number;
        /** In the order the model was given them, which is what [1] and [2] refer to. */
        sources: Passage[];
        answer: string;
        timing: {
            retrieval_ms: number;
            first_token_ms: number;
            total_ms: number;
        };
    }[];
    matches: Record<
        string,
        {
            matches: { vehicle: number; fit: string; reason: string }[];
            ms: number;
        }
    >;
    drafts: {
        lead: number;
        vehicles: number[];
        text: string;
        total_ms: number;
    }[];
};

const { answers, matches, drafts } = recorded as unknown as Recorded;

const answersFor = (user: number | undefined) =>
    answers.filter((a) => a.user === undefined || a.user === user);

/** The customer the tour uses for matching and writing. */
export const HERO = drafts[0]?.lead ?? 0;

const same = (text: string) =>
    text
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, '')
        .trim();

export const suggestions = (): string[] =>
    answersFor(currentUser()?.id).map((a) => a.question);

/** RetrievedChunk::toArray() */
function source(data: Dealership, passage: Passage) {
    if ('lead' in passage) {
        return {
            // Past every document passage, so the ids can't clash.
            id: 100_000 + passage.lead,
            type: passage.type,
            label: passage.heading,
            section: null,
            excerpt: excerpt(
                // Same number of days ago as when it was recorded.
                passage.content.replace(/[A-Z][a-z]{2} \d+, \d{4}/, (date) =>
                    sinceExport(new Date(date)).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                    }),
                ),
            ),
            url: `/leads/${passage.lead}`,
            score: 0,
        };
    }

    const document = data.documents.find((d) =>
        d.chunks.some((c) => c.id === passage.chunk),
    )!;
    const chunk = document.chunks.find((c) => c.id === passage.chunk)!;
    const section = chunk.heading?.includes(': ')
        ? chunk.heading.slice(chunk.heading.indexOf(': ') + 2)
        : null;

    return {
        id: chunk.id,
        type: 'document',
        label: document.title,
        section,
        excerpt: excerpt(chunk.content),
        url: `/knowledge/${document.id}#passage-${chunk.position}`,
        score: 0,
    };
}

const excerpt = (text: string) =>
    text.length > 220 ? `${text.slice(0, 219)}…` : text;

const pause = (ms: number) =>
    new Promise((resolve) =>
        setTimeout(
            resolve,
            matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms,
        ),
    );

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });

type Send = (event: string, data: unknown) => void;

function stream(
    signal: AbortSignal | null | undefined,
    play: (send: Send, say: (text: string) => Promise<void>) => Promise<void>,
): Response {
    const encoder = new TextEncoder();
    let stopped = false;

    return new Response(
        new ReadableStream<Uint8Array>({
            async start(controller) {
                signal?.addEventListener('abort', () => {
                    if (!stopped) {
                        stopped = true;
                        controller.error(
                            new DOMException('Stopped', 'AbortError'),
                        );
                    }
                });

                const send: Send = (event, data) => {
                    if (!stopped) {
                        controller.enqueue(
                            encoder.encode(
                                `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
                            ),
                        );
                    }
                };

                // The recorded words, a few at a time and quicker than a laptop model writes.
                await play(send, async (text) => {
                    for (const word of text.match(/\s*\S+/g) ?? []) {
                        if (stopped) {
                            return;
                        }

                        send('delta', { text: word });
                        await pause(28);
                    }
                });

                if (!stopped) {
                    stopped = true;
                    controller.close();
                }
            },
        }),
        { headers: { 'Content-Type': 'text/event-stream' } },
    );
}

function ask(question: string, signal?: AbortSignal | null): Response {
    const found = answersFor(currentUser()?.id).find(
        (a) => same(a.question) === same(question),
    );

    return stream(signal, async (send, say) => {
        await pause(450);

        if (!found) {
            send('error', {
                message:
                    "This demo plays back recorded answers, so it can't answer new questions. Refresh the page to see the ones it knows.",
            });

            return;
        }

        send('sources', {
            sources: found.sources.map((passage) => source(current(), passage)),
            ms: found.timing.retrieval_ms,
        });
        await pause(700);
        await say(found.answer);
        send('done', found.timing);
        complete('ask');
    });
}

async function match(leadId: number): Promise<Response> {
    const found = matches[leadId];

    await pause(900);

    if (!found) {
        return json({ message: notRecorded('matches') }, 422);
    }

    const data = current();
    const { vehicle } = pagesFor(data, currentUser()!, new Date());

    complete('match');

    return json({
        ms: found.ms,
        matches: found.matches.map(({ vehicle: id, fit, reason }) => ({
            vehicle: vehicle(data.vehicles.find((v) => v.id === id)!),
            fit,
            reason,
        })),
    });
}

function followUp(
    leadId: number,
    vehicleIds: number[],
    signal?: AbortSignal | null,
): Response {
    const key = [...vehicleIds].sort((a, b) => a - b).join();
    const forLead = drafts.filter((d) => d.lead === leadId);
    const found = forLead.find(
        (d) => [...d.vehicles].sort((a, b) => a - b).join() === key,
    );

    return stream(signal, async (send, say) => {
        await pause(800);

        if (!found) {
            send('error', {
                message: forLead.length
                    ? 'This demo has no recorded email for that choice of vehicles. Press Find matches and keep the ones it ticks.'
                    : notRecorded('email'),
            });

            return;
        }

        await say(found.text);
        send('done', { total_ms: found.total_ms });
        complete('write');
    });
}

function notRecorded(what: 'matches' | 'email'): string {
    const data = current();
    const names = Object.keys(matches)
        .map((id) => data.leads.find((l) => l.id === Number(id))!)
        .filter((lead) => canSee(currentUser()!, lead))
        .map((lead) => {
            const c = data.customers.find(
                (row) => row.id === lead.customer_id,
            )!;

            return `${c.first_name} ${c.last_name}`;
        });

    return `This demo has no recorded ${what} for this customer. Try ${new Intl.ListFormat('en', { type: 'disjunction' }).format(names)}.`;
}

/** The three AI endpoints are plain fetch calls, so they're answered here. Everything else passes through. */
export function answerFetch(): void {
    const real = window.fetch.bind(window);

    window.fetch = async (input, init) => {
        const { pathname } = new URL(
            input instanceof Request ? input.url : input,
            window.location.origin,
        );
        const [, section, id, action] = pathname.split('/');
        const body = () =>
            JSON.parse(typeof init?.body === 'string' ? init.body : '{}');

        if (pathname === '/assistant/ask') {
            return ask(body().question, init?.signal);
        }

        if (section === 'leads' && action === 'matches') {
            return match(Number(id));
        }

        if (section === 'leads' && action === 'follow-up') {
            return followUp(Number(id), body().vehicle_ids ?? [], init?.signal);
        }

        return real(input, init);
    };
}
