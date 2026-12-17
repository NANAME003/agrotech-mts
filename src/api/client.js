// Модуль взаимодействия с REST API (json-server).
// Все запросы к серверу проходят через функцию request: здесь в одном месте
// обрабатываются ошибки сети и коды ответа сервера.

export const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.name = "ApiError";
        this.status = status;
    }
}

export async function request(path, { method = "GET", body } = {}) {
    const options = { method };
    if (body !== undefined) {
        options.headers = { "Content-Type": "application/json" };
        options.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await fetch(BASE_URL + path, options);
    } catch {
        throw new ApiError("Нет связи с сервером. Запущен ли json-server (npm run server)?", 0);
    }

    if (response.status === 404) throw new ApiError("Запись не найдена", 404);
    if (!response.ok) throw new ApiError(`Ошибка сервера: ${response.status}`, response.status);

    const text = await response.text();
    return text ? JSON.parse(text) : null;
}

// Превращает объект параметров в строку запроса: { machineId: 1 } -> "?machineId=1"
export function toQuery(params = {}) {
    const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== "");
    if (entries.length === 0) return "";
    return "?" + new URLSearchParams(entries).toString();
}

// Набор стандартных операций CRUD для одной коллекции json-server
export function createResource(path) {
    return {
        getAll: (params) => request(path + toQuery(params)),
        getById: (id) => request(`${path}/${id}`),
        create: (data) => request(path, { method: "POST", body: data }),
        update: (id, data) => request(`${path}/${id}`, { method: "PATCH", body: data }),
        remove: (id) => request(`${path}/${id}`, { method: "DELETE" }),
    };
}

export const machinesApi = createResource("/machines");
export const operatorsApi = createResource("/operators");
export const fieldsApi = createResource("/fields");
export const tasksApi = createResource("/tasks");
export const maintenanceApi = createResource("/maintenance");
