// Поиск, фильтрация и сортировка списков (реестр техники, задания).

import { hoursToService } from "./stats.js";

function includesText(value, search) {
    return String(value ?? "").toLowerCase().includes(search);
}

// filters: { search, type, status } — пустая строка означает «все»
export function filterMachines(machines, { search = "", type = "", status = "" } = {}) {
    const text = search.trim().toLowerCase();
    return machines.filter((m) =>
        (type === "" || m.type === type) &&
        (status === "" || m.status === status) &&
        (text === "" || [m.invNumber, m.name, m.brand, m.location].some((v) => includesText(v, text)))
    );
}

const MACHINE_SORTERS = {
    invNumber: (a, b) => a.invNumber.localeCompare(b.invNumber),
    name: (a, b) => a.name.localeCompare(b.name, "ru"),
    yearDesc: (a, b) => b.year - a.year,
    hoursDesc: (a, b) => b.engineHours - a.engineHours,
    service: (a, b) => hoursToService(a) - hoursToService(b),
};

export const MACHINE_SORT_OPTIONS = [
    { value: "invNumber", label: "По инвентарному номеру" },
    { value: "name", label: "По названию" },
    { value: "yearDesc", label: "Сначала новые" },
    { value: "hoursDesc", label: "По наработке" },
    { value: "service", label: "Ближайшее ТО" },
];

// Возвращает НОВЫЙ отсортированный массив (исходный не меняется)
export function sortMachines(machines, sortKey = "invNumber") {
    const sorter = MACHINE_SORTERS[sortKey] ?? MACHINE_SORTERS.invNumber;
    return [...machines].sort(sorter);
}

// filters: { search, status, workType, machineId, operatorId }
export function filterTasks(tasks, { search = "", status = "", workType = "", machineId = "", operatorId = "" } = {}, lookup = {}) {
    const text = search.trim().toLowerCase();
    return tasks
        .filter((t) =>
            (status === "" || t.status === status) &&
            (workType === "" || t.workType === workType) &&
            (machineId === "" || t.machineId === Number(machineId)) &&
            (operatorId === "" || t.operatorId === Number(operatorId)) &&
            (text === "" ||
                includesText(t.title, text) ||
                includesText(lookup.machines?.[t.machineId]?.name, text) ||
                includesText(lookup.operators?.[t.operatorId]?.fullName, text))
        )
        .sort((a, b) => b.startDate.localeCompare(a.startDate));
}

// Массив -> объект для быстрого поиска по id: { 1: {...}, 2: {...} }
export function indexById(items = []) {
    return Object.fromEntries(items.map((item) => [item.id, item]));
}
