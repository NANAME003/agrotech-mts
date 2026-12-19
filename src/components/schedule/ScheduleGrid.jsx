import { Link } from "react-router-dom";
import { MACHINE_TYPES, WORK_TYPES } from "../../data/dictionaries.js";
import { formatDayHeader, parseISO } from "../../utils/date.js";
import { laneCount, layoutTasks } from "../../utils/schedule.js";
import StatusBadge from "../ui/StatusBadge.jsx";

const NAME_COLUMN = "minmax(190px, 220px)";
const DAY_COLUMN = "minmax(96px, 1fr)";

function isWeekend(iso) {
    const day = parseISO(iso).getDay();
    return day === 0 || day === 6;
}

// Диаграмма использования техники: строки — техника, колонки — дни.
// Задание рисуется полосой от даты начала до даты окончания.
function ScheduleGrid({ machines, tasks, days, today, selectedId, onSelect }) {
    const columns = `${NAME_COLUMN} repeat(${days.length}, ${DAY_COLUMN})`;

    return (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            <div className="min-w-[860px]">
                {/* Заголовок с днями */}
                <div className="grid border-b border-stone-200 bg-stone-50 text-xs" style={{ gridTemplateColumns: columns }}>
                    <div className="px-4 py-3 font-medium text-stone-500">Техника</div>
                    {days.map((day) => {
                        const { weekday, label } = formatDayHeader(day);
                        const isToday = day === today;
                        return (
                            <div key={day} className={`border-l border-stone-200 px-2 py-2 text-center ${isWeekend(day) ? "bg-stone-100" : ""}`}>
                                <p className={isToday ? "font-medium text-emerald-700" : "text-stone-500"}>{weekday}</p>
                                <p className={isToday ? "mx-auto w-fit rounded-full bg-emerald-700 px-2 font-medium text-white" : "font-medium text-stone-800"}>
                                    {label}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Строки техники */}
                {machines.map((machine) => {
                    const layout = layoutTasks(tasks.filter((t) => t.machineId === machine.id), days);
                    const lanes = laneCount(layout);
                    return (
                        <div key={machine.id} className="relative grid border-b border-stone-100 last:border-b-0" style={{ gridTemplateColumns: columns }}>
                            <div className="px-4 py-3" style={{ gridColumn: 1, gridRow: `1 / span ${lanes}` }}>
                                <Link to={`/machines/${machine.id}`} className="text-sm font-medium text-stone-900 hover:text-emerald-700">
                                    {machine.name}
                                </Link>
                                <p className="flex items-center gap-1.5 text-xs text-stone-500">
                                    {machine.invNumber} · {MACHINE_TYPES[machine.type]}
                                </p>
                                {machine.status !== "ready" && <div className="mt-1"><StatusBadge status={machine.status} /></div>}
                            </div>

                            {/* Фон: клетки дней */}
                            {days.map((day, i) => (
                                <div
                                    key={day}
                                    className={`border-l border-stone-100 ${isWeekend(day) ? "bg-stone-50" : ""} ${day === today ? "bg-emerald-50/60" : ""}`}
                                    style={{ gridColumn: i + 2, gridRow: `1 / span ${lanes}`, minHeight: "3.25rem" }}
                                />
                            ))}

                            {/* Полосы заданий поверх клеток */}
                            {layout.map(({ task, start, span, lane, cutLeft, cutRight }) => (
                                <button
                                    key={task.id}
                                    type="button"
                                    onClick={() => onSelect(task)}
                                    title={`${task.title} (${WORK_TYPES[task.workType].label})`}
                                    className={`z-10 mx-1 my-1.5 self-center truncate px-2 py-1.5 text-left text-xs font-medium transition-[filter] hover:brightness-110
                                        ${WORK_TYPES[task.workType].color} ${WORK_TYPES[task.workType].ink}
                                        ${task.status === "done" ? "opacity-60" : ""}
                                        ${selectedId === task.id ? "ring-2 ring-stone-900 ring-offset-1" : ""}
                                        ${cutLeft ? "rounded-l-none" : "rounded-l-lg"} ${cutRight ? "rounded-r-none" : "rounded-r-lg"}`}
                                    style={{ gridColumn: `${start + 1} / span ${span}`, gridRow: lane + 1 }}
                                >
                                    {task.title}
                                </button>
                            ))}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default ScheduleGrid;
