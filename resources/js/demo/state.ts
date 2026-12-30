import { ref } from 'vue';
import { dayKey } from './dates';

/** The four things the tour walks through. */
export type StepId = 'move' | 'ask' | 'match' | 'write';

/** Something the visitor did, kept so it can be done again to a fresh dealership after a refresh. */
export type Change = {
    at: string;
    user: number;
    method: string;
    path: string;
    data: Record<string, unknown>;
};

type State = {
    opened: string;
    user: number | null;
    done: StepId[];
    changes: Change[];
};

/** Marcus Chen, the sales rep whose leads the tour uses. */
export const START_USER = 3;

const KEY = 'showroom-demo';

const fresh = (user: number | null = START_USER): State => ({
    opened: new Date().toISOString(),
    user,
    done: [],
    changes: [],
});

/**
 * Everything the demo remembers, in this browser only. It starts again each day, because the
 * sample week is always the current one. Who is signed in carries over.
 */
function load(): State {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY)!) as State | null;

        if (saved) {
            return dayKey(new Date(saved.opened)) === dayKey(new Date())
                ? saved
                : fresh(saved.user);
        }
    } catch {
        // Unreadable, or storage is blocked: start from the beginning.
    }

    return fresh();
}

export const state = ref<State>(load());

function save(next: State): void {
    state.value = next;

    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        // A browser that won't store anything still gets a demo that works until it's closed.
    }
}

/** Another tab may have changed something since. */
export function refresh(): void {
    try {
        if (localStorage.getItem(KEY)) {
            state.value = load();
        }
    } catch {
        // See save().
    }
}

window.addEventListener('storage', refresh);

export function signIn(user: number | null): void {
    save({ ...state.value, user });
}

export function record(change: Change): void {
    save({ ...state.value, changes: [...state.value.changes, change] });
}

export function complete(step: StepId): void {
    if (!state.value.done.includes(step)) {
        save({ ...state.value, done: [...state.value.done, step] });
    }
}

export function startOver(): void {
    save(fresh());
}

if (localStorageWorks() && !localStorage.getItem(KEY)) {
    save(state.value);
}

function localStorageWorks(): boolean {
    try {
        return localStorage.length >= 0;
    } catch {
        return false;
    }
}
