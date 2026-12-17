import { defineConfig } from "@playwright/test";

// Сквозные (e2e) тесты в браузере Microsoft Edge, установленном в системе.
// Перед запуском должны работать сайт и json-server: npm run start
export default defineConfig({
    testDir: "./e2e",
    workers: 1, // тесты меняют данные db.json, поэтому выполняются по очереди
    fullyParallel: false,
    reporter: [["list"]],
    use: {
        baseURL: "http://localhost:5173",
        channel: "msedge",
        viewport: { width: 1366, height: 820 },
        locale: "ru-RU",
    },
});
