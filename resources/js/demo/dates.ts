import type { Dealership } from './types';

const MINUTE = 60_000;

/** Midnight at the start of that day, where the visitor is. */
export function startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, days: number): Date {
    const moved = new Date(date);
    moved.setDate(moved.getDate() + days);

    return moved;
}

/** "2026-11-14", in the visitor's time zone (toISOString would give the UTC day). */
export function dayKey(date: Date): string {
    const two = (n: number) => String(n).padStart(2, '0');

    return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

/** Reads the date and clock time as written and ignores the offset: 2 p.m. at the dealership is 2 p.m. for the visitor too. */
export function wallClock(iso: string): Date {
    const [year, month, day, hour = 0, minute = 0, second = 0] = iso
        .slice(0, 19)
        .split(/[-T:]/)
        .map(Number);

    return new Date(year, month - 1, day, hour, minute, second);
}

export const daysSince = (iso: string, now: Date): number =>
    Math.round(
        (startOfDay(now).getTime() - startOfDay(wallClock(iso)).getTime()) /
            (1440 * MINUTE),
    );

/**
 * Moves every date forward by the days since the export, so it's always a busy current week.
 *
 * The export was made mid-morning. Someone visiting earlier in the day than that would find calls
 * that haven't happened yet, so anything that was in the past at the export stays in the past.
 */
export function bringUpToDate(data: Dealership, now: Date): Dealership {
    const exported = wallClock(data.exported_at);
    const days = daysSince(data.exported_at, now);
    const latest = new Date(now.getTime() - 5 * MINUTE);

    function move<T extends string | null>(iso: T): T {
        if (iso === null) {
            return iso;
        }

        const then = wallClock(iso);
        const moved = addDays(then, days);

        return (
            then <= exported && moved > latest ? latest : moved
        ).toISOString() as T;
    }

    return {
        ...data,
        customers: data.customers.map((c) => ({
            ...c,
            customer_since: move(c.customer_since),
        })),
        vehicles: data.vehicles.map((v) => ({
            ...v,
            arrived_on: dayKey(addDays(wallClock(v.arrived_on), days)),
        })),
        leads: data.leads.map((l) => ({
            ...l,
            last_contacted_at: move(l.last_contacted_at),
            next_follow_up_at: move(l.next_follow_up_at),
            closed_at: move(l.closed_at),
            created_at: move(l.created_at),
            updated_at: move(l.updated_at),
        })),
        activities: data.activities.map((a) => ({
            ...a,
            occurred_at: move(a.occurred_at),
        })),
        // Appointments keep their slot: a 9 a.m. delivery is at 9 whenever you look.
        appointments: data.appointments.map((a) => ({
            ...a,
            starts_at: addDays(wallClock(a.starts_at), days).toISOString(),
            ends_at: addDays(wallClock(a.ends_at), days).toISOString(),
        })),
        documents: data.documents.map((d) => ({
            ...d,
            indexed_at: move(d.indexed_at),
            created_at: move(d.created_at),
        })),
    };
}
