import { buildDays, laneCount, layoutTasks } from "../utils/schedule.js";
import { filterMachines, filterTasks, indexById, sortMachines } from "../utils/filters.js";

describe("schedule.js — раскладка заданий на графике", () => {
    const days = buildDays("2026-12-14", 7);

    test("buildDays строит 7 дат подряд", () => {
        expect(days).toHaveLength(7);
        expect(days[6]).toBe("2026-12-20");
    });

    test("задание обрезается по границам недели", () => {
        const [item] = layoutTasks([{ id: 1, startDate: "2026-12-09", endDate: "2026-12-16", status: "in_progress" }], days);
        expect(item).toMatchObject({ start: 1, span: 3, lane: 0, cutLeft: true, cutRight: false });
    });

    test("пересекающиеся задания уходят на разные строки, отменённые не рисуются", () => {
        const layout = layoutTasks([
            { id: 1, startDate: "2026-12-14", endDate: "2026-12-16", status: "planned" },
            { id: 2, startDate: "2026-12-15", endDate: "2026-12-17", status: "planned" },
            { id: 3, startDate: "2026-12-18", endDate: "2026-12-19", status: "planned" },
            { id: 4, startDate: "2026-12-18", endDate: "2026-12-19", status: "cancelled" },
        ], days);
        expect(layout.map((i) => [i.task.id, i.lane])).toEqual([[1, 0], [2, 1], [3, 0]]);
        expect(laneCount(layout)).toBe(2);
        expect(laneCount([])).toBe(1);
    });
});

describe("filters.js — поиск и сортировка", () => {
    const machines = [
        { id: 1, invNumber: "МТС-002", name: "Беларус 82.1", brand: "МТЗ", type: "tractor", status: "ready", year: 2016, engineHours: 7000, location: "Двор", serviceInterval: 250, lastServiceHours: 6900 },
        { id: 2, invNumber: "МТС-001", name: "ACROS 595", brand: "Ростсельмаш", type: "combine", status: "repair", year: 2020, engineHours: 1900, location: "Мастерская", serviceInterval: 250, lastServiceHours: 1700 },
    ];

    test("поиск по марке без учёта регистра и фильтр по состоянию", () => {
        expect(filterMachines(machines, { search: "мтз" }).map((m) => m.id)).toEqual([1]);
        expect(filterMachines(machines, { status: "repair" }).map((m) => m.id)).toEqual([2]);
        expect(filterMachines(machines, { type: "tractor", status: "repair" })).toEqual([]);
    });

    test("сортировка не меняет исходный массив", () => {
        const sorted = sortMachines(machines, "invNumber");
        expect(sorted.map((m) => m.id)).toEqual([2, 1]);
        expect(machines[0].id).toBe(1);
        expect(sortMachines(machines, "service").map((m) => m.id)).toEqual([2, 1]); // 50 м/ч < 150 м/ч
        expect(sortMachines(machines, "unknown").map((m) => m.id)).toEqual([2, 1]);
    });

    test("filterTasks ищет по названию техники и сортирует по дате", () => {
        const tasks = [
            { id: 1, title: "Вспашка", machineId: 1, operatorId: 1, status: "done", workType: "plowing", startDate: "2026-12-01" },
            { id: 2, title: "Ремонт", machineId: 2, operatorId: 1, status: "planned", workType: "service", startDate: "2026-12-10" },
        ];
        const lookup = { machines: indexById(machines), operators: {} };
        expect(filterTasks(tasks, { search: "acros" }, lookup).map((t) => t.id)).toEqual([2]);
        expect(filterTasks(tasks, {}, lookup).map((t) => t.id)).toEqual([2, 1]);
        expect(filterTasks(tasks, { machineId: "1" }, lookup).map((t) => t.id)).toEqual([1]);
    });
});
