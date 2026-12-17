import {
    averageUtilization, busyMachineIds, completionRate, countBy, fleetSummary, hoursByOperator,
    hoursInPeriod, hoursToService, maintenanceCost, serviceState, upcomingService, utilization,
} from "../utils/stats.js";

const machines = [
    { id: 1, name: "Трактор А", status: "ready", engineHours: 4210, serviceInterval: 250, lastServiceHours: 4000 },
    { id: 2, name: "Трактор Б", status: "ready", engineHours: 7385, serviceInterval: 250, lastServiceHours: 7150 },
    { id: 3, name: "Комбайн", status: "repair", engineHours: 1000, serviceInterval: 250, lastServiceHours: 700 },
    { id: 4, name: "Плуг", status: "decommissioned", engineHours: 100, serviceInterval: 200, lastServiceHours: 0 },
];
const tasks = [
    { id: 1, machineId: 1, operatorId: 1, startDate: "2026-12-14", endDate: "2026-12-17", plannedHours: 32, status: "in_progress" },
    { id: 2, machineId: 2, operatorId: 2, startDate: "2026-12-01", endDate: "2026-12-02", plannedHours: 16, status: "done" },
    { id: 3, machineId: 2, operatorId: 2, startDate: "2026-12-15", endDate: "2026-12-15", plannedHours: 8, status: "cancelled" },
];

describe("stats.js — статистические показатели", () => {
    test("countBy считает записи по значению поля", () => {
        expect(countBy(machines, "status")).toEqual({ ready: 2, repair: 1, decommissioned: 1 });
    });

    test("ресурс до ТО и его состояние", () => {
        expect(hoursToService(machines[0])).toBe(40);
        expect(serviceState(machines[0])).toBe("ok");
        expect(serviceState(machines[1])).toBe("soon"); // 15 м/ч
        expect(serviceState(machines[2])).toBe("overdue"); // -50 м/ч
    });

    test("upcomingService: сначала просроченные, списанная техника не попадает", () => {
        expect(upcomingService(machines).map((m) => m.id)).toEqual([3, 2]);
    });

    test("занятость и сводка по парку на дату", () => {
        expect([...busyMachineIds(tasks, "2026-12-15")]).toEqual([1]); // отменённое задание не занимает
        expect(fleetSummary(machines, tasks, "2026-12-15")).toEqual({ total: 4, free: 1, busy: 1, service: 1, decommissioned: 1 });
    });

    test("hoursInPeriod делит часы задания пропорционально дням", () => {
        expect(hoursInPeriod(tasks[0], "2026-12-16", "2026-12-31")).toBe(16); // 2 дня из 4
        expect(hoursInPeriod(tasks[0], "2026-11-01", "2026-11-30")).toBe(0);
    });

    test("загрузка техники за неделю", () => {
        const rows = utilization(machines, tasks, "2026-12-14", "2026-12-20"); // фонд 7*8 = 56 ч
        expect(rows[0]).toEqual({ id: 1, name: "Трактор А", hours: 32, percent: 57 });
        expect(rows).toHaveLength(3); // списанная техника не учитывается
        expect(averageUtilization(machines, tasks, "2026-12-14", "2026-12-20")).toBe(19);
        expect(averageUtilization([], tasks, "2026-12-14", "2026-12-20")).toBe(0);
    });

    test("часы исполнителей, процент выполнения и затраты на ТО", () => {
        expect(hoursByOperator([{ id: 1, fullName: "Петров" }, { id: 2, fullName: "Сидоренко" }], tasks, "2026-12-01", "2026-12-31"))
            .toEqual([{ id: 1, name: "Петров", hours: 32 }, { id: 2, name: "Сидоренко", hours: 16 }]);
        expect(completionRate(tasks)).toBe(50);
        expect(completionRate([])).toBe(0);
        const records = [{ date: "2026-12-05", cost: 1000 }, { date: "2026-11-01", cost: 500 }];
        expect(maintenanceCost(records, "2026-12-01", "2026-12-31")).toBe(1000);
    });
});
