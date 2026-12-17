import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

// Конфигурация сборщика Vite: React + Tailwind CSS + тесты Vitest
export default defineConfig({
    plugins: [react(), tailwindcss()],
    server: { port: 5173 },
    test: {
        environment: "jsdom",
        globals: true,
        setupFiles: "./src/test/setup.js",
        exclude: ["e2e/**", "node_modules/**"], // e2e-тесты запускает Playwright, а не Vitest
        coverage: {
            provider: "v8",
            include: ["src/utils/**", "src/api/**", "src/components/ui/**"],
            reporter: ["text", "html"],
        },
    },
});
