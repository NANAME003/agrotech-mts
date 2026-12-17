// Расчёт статистических показателей для главной страницы и админ-панели.
// Все функции «чистые»: получают массивы данных и возвращают результат, ничего не меняя.
// Поэтому их легко проверять автотестами.

import { SERVICE_WARNING_HOURS, SHIFT_HOURS } from "../data/dictionaries.js";
import { daysInclusive, isWithin, rangesOverlap } from "./date.js";

const ACTIVE = ["planned", "in_progress"];

// Подсчёт количества элементов по значению поля: countBy(machines, "status") -> { ready: 9, repair: 1 }
export function countBy(items, key) {
    return items.reduce((acc, item) => {
        acc[item[key]] = (acc[item[key]] ?? 0) + 1;
        return acc;
    }, {});
}

// Сколько моточасов осталось до следующего ТО (отрицательное — ТО просрочено)
export function hoursToService(machine) {
    return machine.lastServiceHours + machine.serviceInterval - machine.engineHours;
}

export function serviceState(machine) {
    const left = hoursToService(machine);
    if (left < 0) return "overdue";
    if (left <= SERVICE_WARNING_HOURS) return "soon";
    return "ok";
}

// Техника, которой скоро нужно ТО или ТО уже просрочено (списанную не учитываем)
export function upcomingService(machines) {
    return machines
        .filter((m) => m.status !== "decommissioned" && serviceState(m) !== "ok")
        .map((m) => ({ ...m, hoursLeft: hoursToService(m) }))
        .sort((a, b) => a.hoursLeft - b.hoursLeft);
}

// Активные задания, которые идут в указанный день
export function tasksOnDate(tasks, dateISO) {
    return tasks.filter((t) => ACTIVE.includes(t.status) && isWithin(dateISO, t.startDate, t.endDate));
}

// id техники, занятой заданиями в указанный день
export function busyMachineIds(tasks, dateISO) {
    return new Set(tasksOnDate(tasks, dateISO).map((t) => t.machineId));
}

// Сводка по парку техники на дату: свободна / занята / на обслуживании / списана
export function fleetSummary(machines, tasks, dateISO) {
    const busy = busyMachineIds(tasks, dateISO);
    const summary = { total: machines.length, free: 0, busy: 0, service: 0, decommissioned: 0 };
    for (const machine of machines) {
        if (machine.status === "decommissioned") summary.decommissioned += 1;
        else if (machine.status !== "ready") summary.service += 1;
        else if (busy.has(machine.id)) summary.busy += 1;
        else summary.free += 1;
    }
    return summary;
}

// Часы задания, приходящиеся на период [from; to] (пропорционально числу дней)
export function hoursInPeriod(task, from, to) {
    if (!rangesOverlap(task.startDate, task.endDate, from, to)) return 0;
    const start = task.startDate > from ? task.startDate : from;
    const end = task.endDate < to ? task.endDate : to;
    const share = daysInclusive(start, end) / daysInclusive(task.startDate, task.endDate);
    return task.plannedHours * share;
}

// Загрузка каждой единицы техники за период в процентах от сменного фонда времени
export function utilization(machines, tasks, from, to) {
    const capacity = daysInclusive(from, to) * SHIFT_HOURS;
    return machines
        .filter((m) => m.status !== "decommissioned")
        .map((machine) => {
            const hours = tasks
                .filter((t) => t.machineId === machine.id && t.status !== "cancelled")
                .reduce((sum, t) => sum + hoursInPeriod(t, from, to), 0);
            return {
                id: machine.id,
                name: machine.name,
                hours: Math.round(hours),
                percent: Math.min(100, Math.round((hours / capacity) * 100)),
            };
        })
        .sort((a, b) => b.percent - a.percent);
}

// Средняя загрузка парка за период
export function averageUtilization(machines, tasks, from, to) {
    const rows = utilization(machines, tasks, from, to);
    if (rows.length === 0) return 0;
    return Math.round(rows.reduce((sum, r) => sum + r.percent, 0) / rows.length);
}

// Плановые часы по исполнителям за период (отменённые задания не считаем)
export function hoursByOperator(operators, tasks, from, to) {
    return operators
        .map((operator) => ({
            id: operator.id,
            name: operator.fullName,
            hours: Math.round(
                tasks
                    .filter((t) => t.operatorId === operator.id && t.status !== "cancelled")
                    .reduce((sum, t) => sum + hoursInPeriod(t, from, to), 0)
            ),
        }))
        .filter((row) => row.hours > 0)
        .sort((a, b) => b.hours - a.hours);
}

// Процент выполненных заданий среди завершённых и текущих (без отменённых)
export function completionRate(tasks) {
    const counted = tasks.filter((t) => t.status !== "cancelled");
    if (counted.length === 0) return 0;
    return Math.round((counted.filter((t) => t.status === "done").length / counted.length) * 100);
}

// Сумма затрат на ТО и ремонт за период
export function maintenanceCost(records, from, to) {
    return records
        .filter((r) => isWithin(r.date, from, to))
        .reduce((sum, r) => sum + Number(r.cost), 0);
}
