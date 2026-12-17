import { ApiError, machinesApi, request, toQuery } from "../api/client.js";

// Подменяем fetch, чтобы проверить работу с REST API без запуска сервера
function mockFetch(status, body) {
    globalThis.fetch = vi.fn().mockResolvedValue({
        status,
        ok: status >= 200 && status < 300,
        text: () => Promise.resolve(body === undefined ? "" : JSON.stringify(body)),
    });
}

afterEach(() => {
    vi.restoreAllMocks();
});

describe("client.js — запросы к json-server", () => {
    test("toQuery пропускает пустые параметры", () => {
        expect(toQuery({ machineId: 1, status: "" })).toBe("?machineId=1");
        expect(toQuery()).toBe("");
    });

    test("GET возвращает разобранный JSON", async () => {
        mockFetch(200, [{ id: 1 }]);
        await expect(machinesApi.getAll()).resolves.toEqual([{ id: 1 }]);
        expect(fetch).toHaveBeenCalledWith("http://localhost:3001/machines", { method: "GET" });
    });

    test("PATCH отправляет тело в формате JSON", async () => {
        mockFetch(200, { id: 3, status: "ready" });
        await machinesApi.update(3, { status: "ready" });
        expect(fetch).toHaveBeenCalledWith("http://localhost:3001/machines/3", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "ready" }),
        });
    });

    test("DELETE с пустым ответом возвращает null", async () => {
        mockFetch(200);
        await expect(request("/tasks/1", { method: "DELETE" })).resolves.toBeNull();
    });

    test("404 и 500 превращаются в понятные ошибки", async () => {
        mockFetch(404);
        await expect(machinesApi.getById(99)).rejects.toThrow("Запись не найдена");
        mockFetch(500);
        await expect(machinesApi.getAll()).rejects.toMatchObject({ name: "ApiError", status: 500 });
    });

    test("нет связи с сервером", async () => {
        globalThis.fetch = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
        const error = await machinesApi.getAll().catch((e) => e);
        expect(error).toBeInstanceOf(ApiError);
        expect(error.message).toMatch(/Нет связи с сервером/);
    });
});
