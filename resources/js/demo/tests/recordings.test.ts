import { expect, test } from 'vite-plus/test';
import dealership from '../data/dealership.json';
import recorded from '../data/recordings.json';

/**
 * The recordings point at leads, vehicles and passages by id, and the seeders give out different
 * ones every time. This catches a new export that would put the model's words next to someone
 * else's car.
 */

const { leads, customers, vehicles, documents } = dealership;
const passages = documents.flatMap((d) => d.chunks);
const nameOf = (id: number) => {
    const lead = leads.find((l) => l.id === id)!;

    return customers.find((c) => c.id === lead.customer_id)!;
};

test.each(recorded.answers)('$question', ({ answer, sources }) => {
    for (const source of sources) {
        if ('chunk' in source) {
            expect(passages.map((p) => p.id)).toContain(source.chunk);
        } else {
            const { first_name, last_name } = nameOf(source.lead!);

            expect(source.heading).toBe(`Timeline: ${first_name} ${last_name}`);
        }
    }

    const cited = [...answer.matchAll(/\[(\d+)\]/g)].map((m) => Number(m[1]));

    expect(cited.length).toBeGreaterThan(0);
    expect(Math.max(...cited)).toBeLessThanOrEqual(sources.length);
});

test.each(Object.entries(recorded.matches))(
    'matches for lead %s name their own vehicles',
    (lead, { matches }) => {
        expect(nameOf(Number(lead))).toBeDefined();

        for (const { vehicle, reason } of matches) {
            expect(reason).toContain(
                vehicles.find((v) => v.id === vehicle)!.title,
            );
        }
    },
);

test.each(recorded.drafts)(
    'the email for lead $lead is to them, about the vehicles it lists',
    ({ lead, vehicles: ids, text }) => {
        expect(text).toContain(`Hi ${nameOf(lead).first_name},`);

        for (const id of ids) {
            expect(text).toContain(vehicles.find((v) => v.id === id)!.title);
        }
    },
);
