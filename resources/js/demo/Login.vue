<script setup lang="ts">
import { onMounted, ref } from 'vue';
import UserAvatar from '@/components/crm/UserAvatar.vue';
import Login from '@/pages/auth/Login.vue';
import dealership from './data/dealership.json';
import { START_USER } from './state';

defineOptions({
    layout: {
        title: 'Log in to the demo',
        description: 'The email and password are filled in for you',
    },
});

defineProps<{ status?: string; canResetPassword: boolean }>();

/** The accounts from the README. What each one sees is the access rule at work. */
const people = [
    { id: START_USER, sees: 'Sales rep. Sees only his own leads.' },
    { id: 1, sees: 'Sales manager. Sees every lead and the leaderboard.' },
    { id: 2, sees: 'Books appointments. Sees every lead.' },
].map((person) => ({
    ...person,
    ...dealership.users.find((user) => user.id === person.id)!,
}));

const chosen = ref(START_USER);

function choose(id: number): void {
    chosen.value = id;
    fill('email', people.find((person) => person.id === id)!.email);
    fill('password', 'password');
}

function fill(id: string, value: string): void {
    const input = document.getElementById(id) as HTMLInputElement;

    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
}

onMounted(() => choose(START_USER));
</script>

<template>
    <Login v-bind="$props" />

    <fieldset class="mt-8">
        <legend class="mb-2 text-sm font-semibold">Log in as</legend>
        <div class="flex flex-col gap-2">
            <button
                v-for="person in people"
                :key="person.id"
                type="button"
                :aria-pressed="chosen === person.id"
                class="flex items-center gap-3 rounded-lg border bg-card p-3 text-left transition-colors hover:border-primary/50 focus-visible:shadow-glow focus-visible:outline-none aria-pressed:border-primary aria-pressed:bg-primary/5"
                @click="choose(person.id)"
            >
                <UserAvatar :name="person.name" class="size-8 text-xs" />
                <span class="flex flex-col">
                    <span class="text-sm font-semibold">{{ person.name }}</span>
                    <span class="text-xs text-muted-foreground">{{
                        person.sees
                    }}</span>
                </span>
            </button>
        </div>
    </fieldset>
</template>
