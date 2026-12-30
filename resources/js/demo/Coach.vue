<script lang="ts">
type Place = 'above' | 'below' | 'left' | 'right';

export type Hint = {
    id: string;
    /** Looked up again and again: pages load, lists change, and the bubble has to keep up. */
    target: () => HTMLElement | null;
    text: string;
    touchText?: string;
    /** Where to sit, best first. The first with room wins. */
    places: Place[];
    /** Bring the target into view once, for screens where it starts below the fold. */
    scroll?: boolean;
};
</script>

<script setup lang="ts">
import { X } from '@lucide/vue';
import { nextTick, onMounted, onUnmounted, ref } from 'vue';

/**
 * A bubble that points at the first hint whose target is on the page. It follows the target, steps
 * aside for menus and dialogs, and waits at the edge of the screen when the target is scrolled away.
 */
const { hints } = defineProps<{ hints: Hint[] }>();
const emit = defineEmits<{ close: [hint: Hint] }>();

const GAP = 16;
const EDGE = 12;

const shown = ref<Hint | null>(null);
const box = ref<HTMLElement | null>(null);
const arrow = ref<HTMLElement | null>(null);
const ring = ref<HTMLElement | null>(null);

const scrolled = new Set<string>();
let frame = 0;
let settledAt = 0;
let last = '';

const top = () =>
    document.getElementById('tour')?.getBoundingClientRect().bottom ?? 0;

function follow(): void {
    frame = requestAnimationFrame(follow);

    const covered = document.querySelector(
        '[role="menu"], [role="dialog"], [role="listbox"]',
    );
    let target: HTMLElement | null = null;
    const hint = covered ? undefined : hints.find((h) => (target = h.target()));

    if (hint?.id !== shown.value?.id) {
        settledAt = 0;
        last = '';
        shown.value = hint ?? null;
        void nextTick();

        return;
    }

    if (!hint || !target || !box.value || !arrow.value || !ring.value) {
        return;
    }

    const element = target as HTMLElement;
    const rect = element.getBoundingClientRect();
    const where = [rect.left, rect.top, rect.width].map(Math.round).join();

    // Wait for entrance animations to stop before pointing, so it never chases a moving card.
    if (where !== last) {
        last = where;

        if (box.value.style.opacity !== '1') {
            settledAt = performance.now() + 220;
        }
    }

    const waiting = performance.now() < settledAt || rect.width === 0;

    if (!waiting && hint.scroll && !scrolled.has(hint.id)) {
        scrolled.add(hint.id);

        if (
            rect.top < top() + EDGE ||
            rect.bottom + box.value.offsetHeight + GAP > innerHeight
        ) {
            element.scrollIntoView({
                block: 'center',
                inline: 'center',
                behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
                    ? 'auto'
                    : 'smooth',
            });
        }
    }

    place(box.value, arrow.value, ring.value, rect, hint.places);
    box.value.style.opacity = waiting ? '0' : '1';
    box.value.style.visibility = waiting ? 'hidden' : 'visible';

    if (waiting) {
        ring.value.style.opacity = '0';
    }
}

onMounted(follow);
onUnmounted(() => cancelAnimationFrame(frame));

const between = (value: number, low: number, high: number) =>
    Math.min(Math.max(value, low), Math.max(low, high));

function place(
    bubble: HTMLElement,
    point: HTMLElement,
    outline: HTMLElement,
    target: DOMRect,
    places: Place[],
): void {
    const [width, height] = [bubble.offsetWidth, bubble.offsetHeight];
    const screen = {
        width: document.documentElement.clientWidth,
        height: window.innerHeight,
    };
    const ceiling = top();
    const middle = {
        x: target.left + target.width / 2,
        y: target.top + target.height / 2,
    };
    const away =
        middle.y < ceiling
            ? 'up'
            : middle.y > screen.height - EDGE
              ? 'down'
              : null;
    const room: Record<Place, boolean> = {
        above: target.top - GAP - height >= ceiling + EDGE,
        below: target.bottom + GAP + height <= screen.height - EDGE,
        left: target.left - GAP - width >= EDGE,
        right: target.right + GAP + width <= screen.width - EDGE,
    };
    const side = places.find((p) => room[p]) ?? places.at(-1)!;

    let x = between(middle.x - width / 2, EDGE, screen.width - width - EDGE);
    let y = between(
        middle.y - height / 2,
        ceiling + EDGE,
        screen.height - height - EDGE,
    );

    if (away === 'up') {
        y = ceiling + EDGE;
    } else if (away === 'down') {
        y = screen.height - height - EDGE - GAP;
    } else if (side === 'above') {
        y = target.top - GAP - height;
    } else if (side === 'below') {
        y = target.bottom + GAP;
    } else if (side === 'left') {
        x = target.left - GAP - width;
    } else {
        x = target.right + GAP;
    }

    bubble.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;

    // The arrow sits on the edge facing the target, as near its middle as the bubble reaches.
    const facing = away === 'up' ? 'below' : away === 'down' ? 'above' : side;
    const along = {
        x: between(middle.x - x, 20, width - 20) - 6,
        y: between(middle.y - y, 18, height - 18) - 6,
    };
    const [arrowX, arrowY] = {
        above: [along.x, height - 7],
        below: [along.x, -5],
        left: [width - 7, along.y],
        right: [-5, along.y],
    }[facing];

    point.style.transform = `translate(${Math.round(arrowX)}px, ${Math.round(arrowY)}px) rotate(45deg)`;

    outline.style.opacity = away ? '0' : '1';
    outline.style.transform = `translate(${Math.round(target.left - 4)}px, ${Math.round(target.top - 4)}px)`;
    outline.style.width = `${Math.round(target.width + 8)}px`;
    outline.style.height = `${Math.round(target.height + 8)}px`;
}
</script>

<template>
    <Teleport to="body">
        <div role="status">
            <template v-if="shown">
                <span
                    ref="ring"
                    aria-hidden="true"
                    class="pointer-events-none fixed top-0 left-0 z-[37] rounded-xl opacity-0 ring-3 ring-[#ffb81c] motion-safe:animate-pulse"
                />
                <div
                    :key="shown.id"
                    ref="box"
                    :data-tour-bubble="shown.id"
                    style="opacity: 0; visibility: hidden"
                    class="fixed top-0 left-0 z-[38] flex w-max max-w-[min(17rem,calc(100vw-1.5rem))] items-start gap-1 rounded-xl bg-[#ffb81c] py-2.5 pr-1.5 pl-3.5 text-sm font-semibold text-[#1a1d1f] shadow-xl transition-opacity duration-200"
                >
                    <p class="py-0.5 leading-snug">
                        <span class="pointer-coarse:hidden">{{
                            shown.text
                        }}</span>
                        <span class="hidden pointer-coarse:inline">{{
                            shown.touchText ?? shown.text
                        }}</span>
                    </p>
                    <button
                        type="button"
                        aria-label="Hide this tip"
                        class="shrink-0 rounded-full p-1.5 outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-black/60"
                        @click="emit('close', shown)"
                    >
                        <X class="size-3.5" />
                    </button>
                    <span
                        ref="arrow"
                        aria-hidden="true"
                        class="absolute top-0 left-0 size-3 rounded-[3px] bg-[#ffb81c]"
                    />
                </div>
            </template>
        </div>
    </Teleport>
</template>
