import { expect, test } from 'vite-plus/test';
import raw from '../data/dealership.json';
import { wallClock } from '../dates';
import { pagesFor } from '../pages';
import type { Dealership } from '../types';
import saved from './server-pages.json';

/**
 * pages.ts writes the controllers and API resources a second time, so this holds it to what the
 * real server sent: `<user id> <address>` => the props of that page, saved at the moment the
 * sample data was exported. `#deferred` is the part the dashboard loads afterwards.
 */

type Json = any; // eslint-disable-line @typescript-eslint/no-explicit-any

const isoDate = /^\d{4}-\d{2}-\d{2}T/;

/** The same moments and links, however each side writes them. */
function normal(value: Json): Json {
    if (typeof value === 'string') {
        if (isoDate.test(value)) {
            return new Date(value).toISOString();
        }

        if (/^(http:\/\/localhost|\/\w+\?)/.test(value)) {
            const { pathname, searchParams } = new URL(value, 'http://demo');
            const query = [...searchParams]
                .map((pair) => pair.join('='))
                .sort();

            return `${pathname}?${query.join('&')}`;
        }

        return value;
    }

    if (Array.isArray(value)) {
        return value.map(normal);
    }

    if (value && typeof value === 'object') {
        return Object.fromEntries(
            Object.entries(value)
                .filter(([key]) => key !== 'path')
                .map(([key, inner]) => [key, normal(inner)]),
        );
    }

    return value;
}

const data = normal(raw) as Dealership;
data.exported_at = raw.exported_at;

/** What the demo's own server builds for the same person and address. */
function demoPage(user: number, address: string): Json {
    const [visible, deferred] = address.split('#');
    const { pathname, searchParams } = new URL(visible, 'http://demo');
    const query = Object.fromEntries(searchParams);
    const [, section, id] = pathname.split('/');
    const row = <T extends { id: number }>(rows: T[]): T =>
        rows.find((r) => r.id === Number(id))!;
    const pages = pagesFor(
        data,
        data.users.find((u) => u.id === user)!,
        wallClock(raw.exported_at),
    );
    const builders: Record<string, () => object> = {
        dashboard: () => pages.dashboard(),
        leads: () =>
            id ? pages.leadShow(row(data.leads)) : pages.leadIndex(query),
        inventory: () =>
            id ? pages.vehicleShow(row(data.vehicles)) : pages.inventory(query),
        appointments: () => pages.appointments(query),
        knowledge: () =>
            id ? pages.knowledgeShow(row(data.documents)) : pages.knowledge(),
        assistant: () => ({ coverage: pages.coverage() }),
    };
    const props = Object.entries(builders[section]());

    return deferred
        ? {
              leaderboard: null,
              ...Object.fromEntries(
                  props
                      .filter(([, value]) => typeof value === 'function')
                      .map(([key, value]) => [key, value()]),
              ),
          }
        : Object.fromEntries(
              props.filter(([, value]) => typeof value !== 'function'),
          );
}

test.each(Object.entries(saved as Record<string, Json>))(
    '%s',
    (key, response) => {
        const [user, address] = key.split(' ');
        const expected = normal(response);

        // Written by the demo for what it can answer, and the paginator's page numbers.
        delete expected.suggestions;
        delete expected.leads?.meta?.links;
        delete expected.vehicles?.meta?.links;

        // PHP sends an empty list where there are no filters.
        if (Array.isArray(expected.filters)) {
            expected.filters = {};
        }

        // Ties the database breaks however it likes: stages on the board, visits at the same time.
        if (expected.view === 'board') {
            expected.leads.data.sort(
                (a: Json, b: Json) => a.position - b.position || a.id - b.id,
            );
        }

        for (const visits of [expected.schedule, expected.appointments]) {
            visits?.sort(
                (a: Json, b: Json) =>
                    a.starts_at.localeCompare(b.starts_at) || a.id - b.id,
            );
        }

        const actual = JSON.parse(
            JSON.stringify(demoPage(Number(user), address)),
        );

        expect(normal(actual)).toEqual(expected);
    },
);
