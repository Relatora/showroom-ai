import { createInertiaApp } from '@inertiajs/vue3';
import { createApp, type DefineComponent } from 'vue';
import { initializeTheme } from '@/composables/useAppearance';
import AppLayout from '@/layouts/AppLayout.vue';
import AuthLayout from '@/layouts/AuthLayout.vue';
import SettingsLayout from '@/layouts/settings/Layout.vue';
import { initializeFlashToast } from '@/lib/flashToast';
import './demo.css';
import { answerFetch } from './recordings';
import { firstPage, http } from './server';
import Tour from './Tour.vue';

/**
 * The free online demo: the same pages as resources/js/app.ts, with an in-browser server behind
 * them and the tour on top. Built by `npm run demo:build`; the real app never loads any of this.
 */

const pages = import.meta.glob<DefineComponent>([
    '../pages/**/*.vue',
    '!../pages/auth/*.vue',
    '!../pages/Welcome.vue',
    './Login.vue',
]);

answerFetch();
initializeTheme();
initializeFlashToast();

void createInertiaApp({
    page: firstPage(),
    http,
    resolve: (name) =>
        pages[name === 'auth/Login' ? './Login.vue' : `../pages/${name}.vue`](),
    title: (title) =>
        title ? `${title} - Showroom AI demo` : 'Showroom AI demo',
    layout: (name) => {
        if (name.startsWith('auth/')) {
            return AuthLayout;
        }

        return name.startsWith('settings/')
            ? [AppLayout, SettingsLayout]
            : AppLayout;
    },
    withApp: (app) => {
        app.directive('focus', {});
    },
    defaults: {
        visitOptions: () => ({ viewTransition: true }),
    },
    progress: false,
}).then(() => createApp(Tour).mount('#tour'));
