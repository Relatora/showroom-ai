import type { HttpClient, HttpResponse, Page } from '@inertiajs/core';
import { apply } from './changes';
import dealership from './data/dealership.json';
import { addDays, bringUpToDate, daysSince } from './dates';
import { canSee, pagesFor } from './pages';
import { suggestions } from './recordings';
import { complete, record, refresh, signIn, state } from './state';
import type { Dealership, UserRow } from './types';

/**
 * The demo's stand-in for Laravel. Inertia asks it for pages exactly as it would ask the server,
 * and it answers from the sample dealership in this browser. Nothing leaves the page.
 */

type Extras = {
    flash?: Record<string, unknown>;
    errors?: Record<string, string>;
};

const PASSWORD = 'password';
const say = (type: 'success' | 'info' | 'error', message: string) => ({
    flash: { toast: { type, message } },
});

let built: { key: string; data: Dealership } | null = null;

/** The dealership as this visitor has left it: today's sample data plus what they've changed. */
export function current(): Dealership {
    const { opened, changes } = state.value;
    const key = `${opened} ${changes.length} ${changes.at(-1)?.at}`;

    if (built?.key !== key) {
        const data = structuredClone(
            bringUpToDate(
                dealership as unknown as Dealership,
                new Date(opened),
            ),
        );

        for (const change of changes) {
            const user = data.users.find((u) => u.id === change.user);

            if (user) {
                apply(data, user, change);
            }
        }

        built = { key, data };
    }

    return built.data;
}

/** Moves a date from the sample data to the same distance from today. */
export const sinceExport = (date: Date): Date =>
    addDays(
        date,
        daysSince(dealership.exported_at, new Date(state.value.opened)),
    );

export const currentUser = (): UserRow | null =>
    current().users.find((u) => u.id === state.value.user) ?? null;

/** Works out one page, or where to go instead. */
function render(address: string, extras: Extras = {}): Page {
    const url = new URL(address, window.location.origin);
    const user = currentUser();
    const path = url.pathname.replace(/\/+$/, '') || '/';

    if (!user) {
        return path === '/login'
            ? page(
                  'auth/Login',
                  '/login',
                  null,
                  { canResetPassword: false },
                  extras,
              )
            : render('/login', extras);
    }

    if (path === '/' || path === '/login') {
        return render('/dashboard', extras);
    }

    const data = current();
    const pages = pagesFor(data, user, new Date());
    const query = Object.fromEntries(url.searchParams);
    const [, section, id] = path.split('/');
    const here = path + url.search;
    const show = (component: string, props: Record<string, unknown>) =>
        page(component, here, user, props, extras);
    const find = <Row extends { id: number }>(rows: Row[]) =>
        rows.find((row) => row.id === Number(id));

    switch (section) {
        case 'dashboard':
            return show('Dashboard', pages.dashboard());

        case 'leads': {
            if (!id) {
                return show('leads/Index', pages.leadIndex(query));
            }

            const lead = find(data.leads);

            if (lead && !canSee(user, lead)) {
                return render(
                    '/leads',
                    say(
                        'error',
                        "That lead belongs to another rep, so you can't open it.",
                    ),
                );
            }

            if (lead) {
                return show('leads/Show', pages.leadShow(lead));
            }

            break;
        }

        case 'inventory': {
            const vehicle = find(data.vehicles);

            if (!id) {
                return show('inventory/Index', pages.inventory(query));
            }

            if (vehicle) {
                return show('inventory/Show', pages.vehicleShow(vehicle));
            }

            break;
        }

        case 'appointments':
            return show('appointments/Index', pages.appointments(query));

        case 'knowledge': {
            const document = find(data.documents);

            if (!id) {
                return show('knowledge/Index', pages.knowledge());
            }

            if (document) {
                return show('knowledge/Show', pages.knowledgeShow(document));
            }

            break;
        }

        case 'assistant':
            return show('assistant/Index', {
                coverage: pages.coverage(),
                suggestions: suggestions(),
            });

        case 'settings': {
            const settings: Record<string, [string, Record<string, unknown>]> =
                {
                    profile: [
                        'settings/Profile',
                        { mustVerifyEmail: false, status: null },
                    ],
                    appearance: ['settings/Appearance', {}],
                    security: [
                        'settings/Security',
                        {
                            canManageTwoFactor: false,
                            passwordRules: 'minlength: 8;',
                        },
                    ],
                    mcp: [
                        'settings/McpAccess',
                        {
                            tokens: [],
                            endpoint: `${window.location.origin}/mcp`,
                        },
                    ],
                };

            return show(...(settings[id] ?? settings.profile));
        }
    }

    return render('/dashboard', say('info', "That page isn't in the demo."));
}

function page(
    component: string,
    url: string,
    user: UserRow | null,
    props: Record<string, unknown>,
    { flash = {}, errors = {} }: Extras,
): Page {
    const resolved = Object.fromEntries(
        Object.entries(props).map(([key, value]) => [
            key,
            typeof value === 'function' ? value() : value,
        ]),
    );

    return {
        component,
        url,
        version: null,
        flash,
        rescuedProps: [],
        props: {
            ...resolved,
            errors,
            name: 'Showroom AI',
            auth: {
                user: user && {
                    ...user,
                    email_verified_at: state.value.opened,
                    created_at: state.value.opened,
                    updated_at: state.value.opened,
                    two_factor_confirmed_at: null,
                },
            },
            sidebarOpen: !/(?:^|;\s*)sidebar_state=false/.test(document.cookie),
            crm: user ? current().options : null,
        },
    } as unknown as Page;
}

/** The page to go back to after a change, as Laravel's back() does. */
const back = () => window.location.pathname + window.location.search;

function send(method: string, path: string, input: Record<string, unknown>) {
    if (path === '/login') {
        const user = current().users.find((u) => u.email === input.email);

        if (!user || input.password !== PASSWORD) {
            return render('/login', {
                errors: {
                    email: 'These credentials do not match our records.',
                },
            });
        }

        signIn(user.id);

        return render('/dashboard');
    }

    if (path === '/logout') {
        signIn(null);

        return render('/login');
    }

    const user = currentUser();

    if (!user) {
        return render('/login');
    }

    const change = {
        at: new Date().toISOString(),
        user: user.id,
        method,
        path,
        data: input,
    };
    // Tried on a copy first, so a refused change leaves no trace.
    const outcome = apply(structuredClone(current()), user, change);

    if (!outcome) {
        return render(
            back(),
            say('info', 'The demo leaves this out. It works in the full app.'),
        );
    }

    if (!outcome.ok) {
        return outcome.status === 422
            ? render(back(), { errors: outcome.errors })
            : render(back(), say('error', "You don't have access to do that."));
    }

    record(change);

    if (path.endsWith('/stage')) {
        complete('move');
    }

    return render(
        back(),
        outcome.toast &&
            say(outcome.toast.type as 'success', outcome.toast.message),
    );
}

const plain = (data: unknown): Record<string, unknown> =>
    JSON.parse(
        JSON.stringify(
            data instanceof FormData ? Object.fromEntries(data) : (data ?? {}),
        ),
    );

export const firstPage = (): Page =>
    render(window.location.pathname + window.location.search);

/** Passed to Inertia in place of its own HTTP client. */
export const http: HttpClient = {
    async request({ method, url, data, params }): Promise<HttpResponse> {
        refresh();

        const address = new URL(url, window.location.origin);

        for (const [key, value] of Object.entries(params ?? {})) {
            if (
                (typeof value === 'string' && value !== '') ||
                typeof value === 'number' ||
                typeof value === 'boolean'
            ) {
                address.searchParams.set(key, String(value));
            }
        }

        const answer =
            method.toLowerCase() === 'get'
                ? render(address.pathname + address.search)
                : send(method.toLowerCase(), address.pathname, plain(data));

        return {
            status: 200,
            data: JSON.stringify(answer),
            headers: { 'x-inertia': 'true' },
        };
    },
};
