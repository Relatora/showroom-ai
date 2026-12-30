import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite-plus';

const path = (relative: string) =>
    fileURLToPath(new URL(relative, import.meta.url));

/**
 * The free online demo: static files, no PHP. The route helpers come from a committed copy
 * because Wayfinder needs `php artisan` to write them. See docs/adr/006.
 */
export default defineConfig({
    root: path('./resources/js/demo'),
    publicDir: false,
    // Or it makes a node_modules folder of its own next to the source.
    cacheDir: path('./node_modules/.vite-demo'),
    plugins: [tailwindcss(), vue()],
    resolve: {
        alias: [
            {
                find: /^@\/(actions|routes|wayfinder)(?=\/|$)/,
                replacement: path('./resources/js/demo/generated/$1'),
            },
            { find: /^@\//, replacement: path('./resources/js/') },
        ],
    },
    build: {
        outDir: path('./dist-demo'),
        emptyOutDir: true,
        chunkSizeWarningLimit: 900,
    },
    test: {
        // The dealership's own clock, whatever the laptop running the tests says.
        env: { TZ: 'America/Toronto' },
    },
});
