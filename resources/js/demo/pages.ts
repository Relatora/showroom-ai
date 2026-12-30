import type {
    Activity,
    Appointment,
    Customer,
    Lead,
    LeadStage,
    UserSummary,
    Vehicle,
} from '@/types/crm';
import { addDays, dayKey, startOfDay, wallClock } from './dates';
import type {
    ActivityRow,
    AppointmentRow,
    CustomerRow,
    Dealership,
    DocumentRow,
    LeadRow,
    UserRow,
    VehicleRow,
} from './types';

/**
 * The props of every page, worked out from the sample dealership the way the Laravel controllers
 * work them out from Postgres. Each function names the PHP it mirrors. If you change a rule there,
 * change it here: `npm run demo:test` compares the two against pages saved from the real app.
 */

const OPEN: LeadStage[] = [
    'new',
    'contacted',
    'appointment',
    'test_drive',
    'negotiation',
];

export const isOpen = (lead: LeadRow): boolean => OPEN.includes(lead.stage);

/** UserRole::seesWholePipeline() */
export const seesWholePipeline = (user: UserRow): boolean =>
    user.role !== 'rep';

/** LeadPolicy::view() and update(), and the Lead::visibleTo() scope */
export const canSee = (user: UserRow, lead: LeadRow): boolean =>
    seesWholePipeline(user) || lead.assigned_user_id === user.id;

type Query = Record<string, string | undefined>;
type Props = Record<string, unknown>;

/** `nulls first`, ties in the order the rows were added */
const oldestContactFirst = (a: LeadRow, b: LeadRow): number =>
    (a.last_contacted_at ?? '').localeCompare(b.last_contacted_at ?? '') ||
    a.id - b.id;

const has = (text: string | null, term: string): boolean =>
    (text ?? '').toLowerCase().includes(term.toLowerCase());

export function pagesFor(data: Dealership, user: UserRow, now: Date) {
    const today = startOfDay(now);
    const tomorrow = addDays(today, 1);
    const staleBefore = new Date(now.getTime() - 3 * 86_400_000).toISOString();

    const customers = new Map(data.customers.map((c) => [c.id, c]));
    const vehicles = new Map(data.vehicles.map((v) => [v.id, v]));
    const users = new Map(data.users.map((u) => [u.id, u]));
    const leads = new Map(data.leads.map((l) => [l.id, l]));
    const mine = data.leads.filter((lead) => canSee(user, lead));

    // The API resources

    const summary = ({ id, name, title, role }: UserRow): UserSummary => ({
        id,
        name,
        title,
        role,
    });

    const customer = (c: CustomerRow): Customer => ({
        ...c,
        name: `${c.first_name} ${c.last_name}`,
    });

    function vehicle(row: VehicleRow): Vehicle {
        const { arrived_on, ...rest } = row;

        return {
            ...rest,
            days_on_lot: Math.floor(
                (now.getTime() - wallClock(arrived_on).getTime()) / 86_400_000,
            ),
        };
    }

    const isStale = (lead: LeadRow): boolean =>
        isOpen(lead) &&
        (lead.last_contacted_at === null ||
            lead.last_contacted_at < staleBefore);

    function lead(
        row: LeadRow,
        load: ('customer' | 'assignee' | 'vehicle')[],
    ): Lead {
        const { customer_id, assigned_user_id, vehicle_id } = row;

        return {
            id: row.id,
            stage: row.stage,
            temperature: row.temperature,
            source: row.source,
            budget_max: row.budget_max,
            interest: row.interest,
            trade_in: row.trade_in,
            position: row.position,
            is_stale: isStale(row),
            last_contacted_at: row.last_contacted_at,
            next_follow_up_at: row.next_follow_up_at,
            closed_at: row.closed_at,
            lost_reason: row.lost_reason,
            created_at: row.created_at,
            ...(load.includes('customer') && {
                customer: customer(customers.get(customer_id)!),
            }),
            ...(load.includes('assignee') && {
                assignee:
                    assigned_user_id === null
                        ? null
                        : summary(users.get(assigned_user_id)!),
            }),
            ...(load.includes('vehicle') && {
                vehicle:
                    vehicle_id === null
                        ? null
                        : vehicle(vehicles.get(vehicle_id)!),
            }),
            can: {
                update: canSee(user, row),
                reassign: user.role === 'manager',
            },
        };
    }

    const card = (row: LeadRow) =>
        lead(row, ['customer', 'assignee', 'vehicle']);

    const activity = (row: ActivityRow): Activity => ({
        id: row.id,
        type: row.type,
        body: row.body,
        meta: row.meta,
        occurred_at: row.occurred_at,
        user: row.user_id === null ? null : summary(users.get(row.user_id)!),
    });

    const appointment = (
        row: AppointmentRow,
        withLead: boolean,
    ): Appointment => ({
        id: row.id,
        type: row.type,
        status: row.status,
        starts_at: row.starts_at,
        ends_at: row.ends_at,
        notes: row.notes,
        lead_id: row.lead_id,
        ...(withLead && {
            lead: lead(leads.get(row.lead_id)!, ['customer']),
        }),
        user: summary(users.get(row.user_id)!),
        vehicle:
            row.vehicle_id === null
                ? null
                : vehicle(vehicles.get(row.vehicle_id)!),
    });

    const appointmentsBetween = (from: Date, to: Date): AppointmentRow[] =>
        data.appointments
            .filter(
                (a) =>
                    canSee(user, leads.get(a.lead_id)!) &&
                    a.starts_at >= from.toISOString() &&
                    a.starts_at < to.toISOString(),
            )
            .sort(
                (a, b) => a.starts_at.localeCompare(b.starts_at) || a.id - b.id,
            );

    const reps = (): UserSummary[] =>
        data.users
            .filter((u) => u.role === 'rep')
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(summary);

    /** Laravel's paginator */
    function paginate<Row, Item>(
        rows: Row[],
        perPage: number,
        path: string,
        query: Query,
        present: (row: Row) => Item,
    ) {
        const last = Math.max(1, Math.ceil(rows.length / perPage));
        const current = Math.max(1, Number(query.page) || 1);
        const from = (current - 1) * perPage;
        const shown = rows.slice(from, from + perPage);
        const url = (page: number) => {
            const params = new URLSearchParams();

            for (const [key, value] of Object.entries({
                ...query,
                page: String(page),
            })) {
                if (value) {
                    params.set(key, value);
                }
            }

            return `${path}?${params}`;
        };

        return {
            data: shown.map(present),
            links: {
                first: url(1),
                last: url(last),
                prev: current > 1 ? url(current - 1) : null,
                next: current < last ? url(current + 1) : null,
            },
            meta: {
                current_page: current,
                last_page: last,
                from: shown.length ? from + 1 : null,
                to: shown.length ? from + shown.length : null,
                total: rows.length,
                per_page: perPage,
            },
        };
    }

    // The controllers

    /** DashboardController. The functions are its deferred props. */
    function dashboard(): Props {
        const open = mine.filter(isOpen);
        const stale = open.filter(isStale).sort(oldestContactFirst);
        const day = appointmentsBetween(today, tomorrow);

        return {
            today: {
                appointments: day.filter((a) => a.status === 'scheduled')
                    .length,
                followUpsDue: open.filter(
                    (l) =>
                        l.next_follow_up_at !== null &&
                        l.next_follow_up_at < tomorrow.toISOString(),
                ).length,
                stale: stale.length,
            },
            callFirst: stale.slice(0, 6).map(card),
            schedule: day.map((a) => appointment(a, true)),
            pipeline: () =>
                OPEN.map((stage) => {
                    const at = open.filter((l) => l.stage === stage);

                    return {
                        stage,
                        count: at.length,
                        value: at.reduce(
                            (sum, l) => sum + (l.budget_max ?? 0),
                            0,
                        ),
                    };
                }),
            sources: () => {
                const since = addDays(now, -90).toISOString();

                return data.options.sources
                    .map(({ value }) => {
                        const from = mine.filter(
                            (l) => l.source === value && l.created_at >= since,
                        );

                        return {
                            source: value,
                            count: from.length,
                            won: from.filter((l) => l.stage === 'won').length,
                        };
                    })
                    .sort((a, b) => b.count - a.count);
            },
            leaderboard: seesWholePipeline(user)
                ? () => {
                      const month = new Date(
                          now.getFullYear(),
                          now.getMonth(),
                          1,
                      ).toISOString();

                      return reps()
                          .map(({ id, name }) => {
                              const theirs = data.leads.filter(
                                  (l) => l.assigned_user_id === id,
                              );

                              return {
                                  id,
                                  name,
                                  won: theirs.filter(
                                      (l) =>
                                          l.stage === 'won' &&
                                          (l.closed_at ?? '') >= month,
                                  ).length,
                                  open: theirs.filter(isOpen).length,
                              };
                          })
                          .sort((a, b) => b.won - a.won);
                  }
                : null,
        };
    }

    /** LeadController::index() */
    function leadIndex(query: Query): Props {
        const { q, temperature, assignee, stale } = query;
        const view = query.view === 'list' ? 'list' : 'board';
        const found = mine.filter((l) => {
            const c = customers.get(l.customer_id)!;

            return (
                (!q ||
                    has(l.interest, q) ||
                    has(c.email, q) ||
                    has(`${c.first_name} ${c.last_name}`, q)) &&
                (!temperature || l.temperature === temperature) &&
                (!assignee ||
                    (assignee === 'me'
                        ? l.assigned_user_id === user.id
                        : assignee === 'unassigned'
                          ? l.assigned_user_id === null
                          : l.assigned_user_id === Number(assignee))) &&
                (!['1', 'true', 'on', 'yes'].includes(stale ?? '') ||
                    isStale(l))
            );
        });
        // What closed in the last fortnight stays on the board.
        const recently = addDays(now, -14).toISOString();

        return {
            view,
            leads:
                view === 'board'
                    ? {
                          data: found
                              .filter(
                                  (l) =>
                                      isOpen(l) ||
                                      (l.closed_at ?? '') >= recently,
                              )
                              .sort(
                                  (a, b) =>
                                      a.position - b.position || a.id - b.id,
                              )
                              .map(card),
                      }
                    : paginate(
                          found.sort(oldestContactFirst),
                          20,
                          '/leads',
                          query,
                          card,
                      ),
            filters: pick(query, ['q', 'temperature', 'assignee', 'stale']),
            team: seesWholePipeline(user) ? reps() : [],
        };
    }

    /** LeadController::show() */
    function leadShow(row: LeadRow): Props {
        return {
            lead: {
                ...card(row),
                activities: data.activities
                    .filter((a) => a.lead_id === row.id)
                    .sort(
                        (a, b) =>
                            b.occurred_at.localeCompare(a.occurred_at) ||
                            a.id - b.id,
                    )
                    .map(activity),
                appointments: data.appointments
                    .filter((a) => a.lead_id === row.id)
                    .sort((a, b) => b.starts_at.localeCompare(a.starts_at))
                    .map((a) => appointment(a, false)),
            },
            team: user.role === 'manager' ? reps() : [],
        };
    }

    /** VehicleController::index() */
    function inventory(query: Query): Props {
        const q = query.q;
        const sorts: Record<string, (a: VehicleRow, b: VehicleRow) => number> =
            {
                newest: (a, b) => b.arrived_on.localeCompare(a.arrived_on),
                oldest: (a, b) => a.arrived_on.localeCompare(b.arrived_on),
                price_low: (a, b) => a.price - b.price,
                price_high: (a, b) => b.price - a.price,
                km_low: (a, b) => a.km - b.km,
            };
        const by = sorts[query.sort ?? 'newest'] ?? sorts.newest;
        const found = data.vehicles
            .filter(
                (v) =>
                    (!q ||
                        [v.title, v.stock_number, v.vin, v.exterior_color].some(
                            (text) => has(text, q),
                        )) &&
                    (!query.body || v.body_style === query.body) &&
                    (!query.powertrain || v.powertrain === query.powertrain) &&
                    (!query.condition || v.condition === query.condition) &&
                    (query.status
                        ? v.status === query.status
                        : v.status !== 'sold') &&
                    (!query.max_price || v.price <= Number(query.max_price)) &&
                    (!query.min_seats || v.seats >= Number(query.min_seats)) &&
                    (!query.min_towing ||
                        (v.towing_lb ?? 0) >= Number(query.min_towing)),
            )
            .sort((a, b) => by(a, b) || a.id - b.id);
        const available = data.vehicles.filter((v) => v.status === 'available');
        const aged = dayKey(addDays(now, -60));

        return {
            vehicles: paginate(found, 24, '/inventory', query, (row) => ({
                ...vehicle(row),
                leads_count: data.leads.filter(
                    (l) => l.vehicle_id === row.id && isOpen(l),
                ).length,
            })),
            filters: pick(query, [
                'q',
                'body',
                'powertrain',
                'condition',
                'status',
                'max_price',
                'min_seats',
                'min_towing',
                'sort',
            ]),
            summary: {
                available: available.length,
                aged: available.filter((v) => v.arrived_on <= aged).length,
            },
        };
    }

    /** VehicleController::show() */
    function vehicleShow(row: VehicleRow): Props {
        return {
            vehicle: vehicle(row),
            leads: mine
                .filter((l) => l.vehicle_id === row.id && isOpen(l))
                .sort(
                    (a, b) =>
                        b.updated_at.localeCompare(a.updated_at) || a.id - b.id,
                )
                .map((l) => lead(l, ['customer', 'assignee'])),
            similar: data.vehicles
                .filter(
                    (v) =>
                        v.id !== row.id &&
                        v.status === 'available' &&
                        v.body_style === row.body_style &&
                        v.price >= Math.trunc(row.price * 0.85) &&
                        v.price <= Math.trunc(row.price * 1.15),
                )
                .sort(
                    (a, b) =>
                        Math.abs(a.price - row.price) -
                            Math.abs(b.price - row.price) || a.id - b.id,
                )
                .slice(0, 4)
                .map(vehicle),
        };
    }

    /** AppointmentController::index() */
    function appointments(query: Query): Props {
        const monday = (date: Date) =>
            addDays(startOfDay(date), -((date.getDay() + 6) % 7));
        const asked = /^\d{4}-\d{2}-\d{2}$/.test(query.week ?? '')
            ? wallClock(query.week!)
            : now;
        const start = monday(asked);

        return {
            week: {
                start: dayKey(start),
                previous: dayKey(addDays(start, -7)),
                next: dayKey(addDays(start, 7)),
                isCurrent: dayKey(start) === dayKey(monday(now)),
            },
            appointments: appointmentsBetween(start, addDays(start, 7)).map(
                (a) => appointment(a, true),
            ),
        };
    }

    /** DocumentController::present() */
    function document(row: DocumentRow) {
        const { chunks: _chunks, ...rest } = row;

        return {
            ...rest,
            category_label: data.categories[row.category] ?? row.category,
        };
    }

    return {
        dashboard,
        leadIndex,
        leadShow,
        inventory,
        vehicleShow,
        vehicle,
        appointments,
        knowledge: (): Props => ({
            documents: data.documents.map(document),
            categories: data.categories,
            canManage: user.role === 'manager',
        }),
        knowledgeShow: (row: DocumentRow): Props => ({
            document: document(row),
            chunks: row.chunks,
        }),
        /** AssistantController::index(). The suggestions come from what was recorded. */
        coverage: () => ({
            documents: data.documents.filter((d) => d.status === 'ready')
                .length,
            vehicles: data.vehicles.length,
            leads: mine.length,
        }),
    };
}

function pick(query: Query, keys: string[]): Query {
    return Object.fromEntries(
        keys.filter((key) => query[key]).map((key) => [key, query[key]]),
    );
}
