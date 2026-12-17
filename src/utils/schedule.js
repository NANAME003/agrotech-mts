// Расчёты для графика использования техники (диаграмма по дням недели).

import { addDays, daysInclusive, rangesOverlap } from "./date.js";

// Список дат периода: buildDays("2026-12-14", 7) -> ["2026-12-14", ..., "2026-12-20"]
export function buildDays(startISO, count) {
    return Array.from({ length: count }, (_, i) => addDays(startISO, i));
}

// Размещает задания одной единицы техники на сетке из days.
// Для каждого задания считает колонку начала (start, с 1) и ширину (span) в днях.
// Если задания пересекаются по датам, они раскладываются на разные строки (lane).
export function layoutTasks(tasks, days) {
    const first = days[0];
    const last = days[days.length - 1];
    const visible = tasks
        .filter((t) => t.status !== "cancelled" && rangesOverlap(t.startDate, t.endDate, first, last))
        .sort((a, b) => a.startDate.localeCompare(b.startDate));

    const laneEnds = []; // дата окончания последнего задания в каждой строке
    return visible.map((task) => {
        const from = task.startDate < first ? first : task.startDate;
        const to = task.endDate > last ? last : task.endDate;

        let lane = laneEnds.findIndex((end) => end < task.startDate);
        if (lane === -1) {
            lane = laneEnds.length;
            laneEnds.push(task.endDate);
        } else {
            laneEnds[lane] = task.endDate;
        }

        return {
            task,
            start: daysInclusive(first, from),
            span: daysInclusive(from, to),
            lane,
            cutLeft: task.startDate < first, // задание началось раньше видимого периода
            cutRight: task.endDate > last, // и закончится позже
        };
    });
}

// Сколько строк нужно для техники (минимум одна)
export function laneCount(layout) {
    return layout.reduce((max, item) => Math.max(max, item.lane + 1), 1);
}
