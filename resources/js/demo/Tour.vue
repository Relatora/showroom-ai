<script setup lang="ts">
import { router } from '@inertiajs/vue3';
import { ArrowRight, Check, Code2, RotateCcw } from '@lucide/vue';
import {
    computed,
    onMounted,
    onUnmounted,
    ref,
    useTemplateRef,
    watch,
} from 'vue';
import { toast } from 'vue-sonner';
import Coach, { type Hint } from './Coach.vue';
import { HERO } from './recordings';
import { current } from './server';
import { signIn, START_USER, startOver, state, type StepId } from './state';

/**
 * The frame around the free demo: what this is, four things to try, and a bubble that points at
 * the next thing to press, on the sign-in screen above all.
 */

const REPO = 'https://github.com/Relatora/showroom-ai';
const PROGRESS = 'tour-progress';

const hero = computed(() => {
    const { leads, customers } = current();
    const customer = customers.find(
        (c) => c.id === leads.find((l) => l.id === HERO)?.customer_id,
    );

    return customer ? `${customer.first_name} ${customer.last_name}` : '';
});

const steps: { id: StepId; title: string; path: string }[] = [
    { id: 'move', title: 'Move a customer along', path: '/leads' },
    { id: 'ask', title: 'Ask about a policy', path: '/assistant' },
    { id: 'match', title: 'Find them a car', path: `/leads/${HERO}` },
    { id: 'write', title: 'Draft the email', path: `/leads/${HERO}` },
];

const path = ref(window.location.pathname);
const done = computed(() => state.value.done);
const user = computed(() => state.value.user);
const next = computed(() => steps.find((s) => !done.value.includes(s.id)));
const signedIn = computed(() => user.value !== null && path.value !== '/login');

/** A full page load, so nothing kept for the last person, or before starting over, stays. */
function openAfresh(address: string): void {
    window.location.href = new URL(address, window.location.origin).href;
}

function go(step: { path: string }): void {
    if (user.value === START_USER) {
        router.visit(step.path);

        return;
    }

    // The steps are a sales rep's morning.
    signIn(START_USER);
    openAfresh(step.path);
}

function restart(): void {
    startOver();
    openAfresh('/leads');
}

// A tick on its own is easy to miss, so say what's done and offer what's next.
watch(
    () => done.value.length,
    (count, before) => {
        if (count <= before) {
            return;
        }

        // After the app's own "Moved to Contacted", so this one lands on top.
        setTimeout(() => {
            const step = next.value;

            if (!step) {
                toast.success("That's all four.", {
                    id: PROGRESS,
                    // Or it keeps the last one's "Next".
                    action: undefined,
                    description:
                        'Look around, or log out and try it as the sales manager.',
                    duration: 8000,
                });

                return;
            }

            toast.success(`${count} of ${steps.length} done`, {
                id: PROGRESS,
                description: `Next: ${step.title}`,
                duration: 12_000,
                action: { label: 'Next', onClick: () => go(step) },
            });
        }, 900);
    },
);

// The bubble

const closed = ref<string[]>([]);
const find = (selector: string) => () =>
    document.querySelector<HTMLElement>(selector);
const button = (label: string) => () =>
    [
        ...document.querySelectorAll<HTMLButtonElement>(
            'main button, li button',
        ),
    ].find((b) => !b.disabled && b.textContent?.trim().startsWith(label)) ??
    null;

/** The stage button after the one the lead is on now. */
const nextStage = () =>
    document
        .querySelector('[aria-label="Pipeline stage"] [aria-current=step]')
        ?.closest('li')
        ?.nextElementSibling?.querySelector<HTMLElement>('button') ?? null;

const hints = computed<Hint[]>(() => {
    if (path.value === '/login') {
        return [
            {
                id: 'log-in',
                target: find('[data-test=login-button]'),
                text: 'Start here: press Log in. Everything is filled in for you.',
                places: ['right', 'below', 'above'],
                scroll: true,
            },
        ];
    }

    if (user.value === null) {
        return [];
    }

    const has = (step: StepId) => done.value.includes(step);
    const here: Hint[] = [];

    // Logging in lands here, with nothing yet to say where the tour went.
    if (path.value === '/dashboard' && next.value) {
        here.push({
            id: 'start',
            target: find('[data-tour-next]'),
            text: done.value.length
                ? 'Carry on here.'
                : 'Four things to try. Start with this one.',
            places: ['below'],
        });
    }

    if (path.value === '/leads' && !has('move')) {
        here.push({
            id: 'move',
            target: find(`main a[href$="/leads/${HERO}"]`),
            text: `Drag ${hero.value} to the next column, or open the card and move them there.`,
            touchText: `Tap ${hero.value} to open this customer.`,
            places: ['right', 'below', 'above'],
            scroll: true,
        });
    }

    if (path.value === '/assistant' && !has('ask')) {
        here.push({
            id: 'ask',
            target: button('Can a customer take a car home'),
            text: 'Pick this one. The answer comes with a numbered link to its source.',
            places: ['below', 'above'],
            scroll: true,
        });
    }

    if (path.value === '/assistant' && has('ask')) {
        here.push({
            id: 'source',
            target: find('main ol a[href*="#passage-"]'),
            text: 'Open the source to check the answer against the policy.',
            places: ['below', 'above'],
        });
    }

    if (path.value.startsWith('/leads/')) {
        if (!has('move')) {
            here.push({
                id: 'stage',
                target: nextStage,
                text: 'Press the next stage. The move is logged on the timeline.',
                places: ['below', 'above'],
                scroll: true,
            });
        } else if (path.value === `/leads/${HERO}`) {
            if (!has('match')) {
                here.push({
                    id: 'match',
                    target: button('Find matches'),
                    text: 'Let the assistant compare the stock with what this customer asked for.',
                    places: ['above', 'left', 'below'],
                    scroll: true,
                });
            } else if (!has('write')) {
                here.push({
                    id: 'write',
                    target: button('Draft follow-up'),
                    text: 'Now have it draft the email about those cars. Nothing gets sent.',
                    places: ['above', 'left', 'below'],
                    scroll: true,
                });
            }
        }
    }

    return here.filter((hint) => !closed.value.includes(hint.id));
});

// Where we are, and how tall the bar is

const bar = useTemplateRef<HTMLElement>('bar');
let observer: ResizeObserver | undefined;
let stop: (() => void) | undefined;

onMounted(() => {
    stop = router.on('navigate', (event) => {
        const [now] = event.detail.page.url.split(/[?#]/);

        if (now !== path.value) {
            path.value = now;
            closed.value = [];
            // "Next: ..." has nothing to say once they're there.
            toast.dismiss(PROGRESS);
        }
    });
    observer = new ResizeObserver(() =>
        document.documentElement.style.setProperty(
            '--tour-height',
            `${bar.value!.offsetHeight}px`,
        ),
    );
    observer.observe(bar.value!);
});
onUnmounted(() => {
    stop?.();
    observer?.disconnect();
});
</script>

<template>
    <aside
        ref="bar"
        aria-label="About this demo"
        class="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-b border-white/10 bg-[#14191d] px-4 py-2 text-sm text-white lg:gap-x-4"
    >
        <p class="leading-snug max-lg:flex-1 max-sm:text-xs lg:max-xl:max-w-44">
            <span class="font-bold">Demo with sample data.</span>
            {{ ' ' }}
            <span class="text-white/75">AI answers are recorded.</span>
        </p>

        <nav
            v-if="signedIn"
            aria-label="Four things to try"
            class="max-lg:order-last max-lg:w-full lg:mx-auto"
        >
            <ol class="flex gap-1">
                <li
                    v-for="(step, i) in steps"
                    :key="step.id"
                    :class="
                        step === next
                            ? 'max-md:w-full'
                            : 'max-md:hidden' /* On a phone, the board needs the room. */
                    "
                >
                    <button
                        type="button"
                        :data-tour-next="step === next || undefined"
                        :class="[
                            'flex w-full items-center gap-2 rounded-full py-1 pr-3 pl-1 text-left whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-white/70',
                            step === next
                                ? 'bg-white/15 font-semibold hover:bg-white/25'
                                : 'text-white/75 hover:bg-white/10 hover:text-white',
                        ]"
                        @click="go(step)"
                    >
                        <span
                            :class="[
                                'flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                                done.includes(step.id)
                                    ? 'bg-emerald-400 text-[#14191d]'
                                    : step === next
                                      ? 'bg-[#ffb81c] text-[#14191d]'
                                      : 'bg-white/15',
                            ]"
                        >
                            <Check
                                v-if="done.includes(step.id)"
                                class="size-3.5"
                            />
                            <template v-else>{{ i + 1 }}</template>
                        </span>
                        <span class="flex-1">{{ step.title }}</span>
                        <span v-if="done.includes(step.id)" class="sr-only"
                            >(done)</span
                        >
                        <ArrowRight
                            v-if="step === next"
                            class="size-3.5 md:hidden"
                        />
                    </button>
                </li>
                <li v-if="!next" class="py-1 text-white/75 md:hidden">
                    All four done. Have a look around.
                </li>
            </ol>
        </nav>

        <div class="flex items-center gap-1 max-lg:ml-auto">
            <button
                type="button"
                class="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-medium text-white/85 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70"
                @click="restart"
            >
                <RotateCcw class="size-3.5" />
                <span class="max-sm:sr-only">Start over</span>
            </button>
            <a
                :href="REPO"
                class="inline-flex items-center gap-1.5 rounded-full px-2 py-1 font-medium text-white/85 outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/70"
            >
                <Code2 class="size-3.5" />
                <span class="max-sm:sr-only">Code</span>
            </a>
        </div>
    </aside>

    <Coach
        :hints="hints"
        @close="(hint: Hint) => (closed = [...closed, hint.id])"
    />
</template>
