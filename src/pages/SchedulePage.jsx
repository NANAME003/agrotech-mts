import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useFarmData } from "../hooks/useFarmData.js";
import { MACHINE_TYPES, toOptions } from "../data/dictionaries.js";
import { addDays, formatDate, isValidISO, startOfWeek, todayISO } from "../utils/date.js";
import { indexById } from "../utils/filters.js";
import { utilization } from "../utils/stats.js";
import { buildDays } from "../utils/schedule.js";
import ScheduleGrid from "../components/schedule/ScheduleGrid.jsx";
import ScheduleLegend from "../components/schedule/ScheduleLegend.jsx";
import TaskDetails from "../components/tasks/TaskDetails.jsx";
import { Alert, EmptyState, Loading } from "../components/ui/Feedback.jsx";
import { btnSecondary, inputClass } from "../components/ui/styles.js";
import PageHeader from "../components/ui/PageHeader.jsx";

const PERIODS = [7, 14];

// График использования техники по дням (планирование).
// Начало периода и вид техники хранятся в адресе: /schedule?start=2026-12-14&type=tractor
function SchedulePage() {
    const { data, loading, error, reload } = useFarmData(["machines", "tasks", "operators", "fields"]);
    const [searchParams, setSearchParams] = useSearchParams();
    const [selected, setSelected] = useState(null);

    const today = todayISO();
    const startParam = searchParams.get("start");
    const start = isValidISO(startParam) ? startOfWeek(startParam) : startOfWeek(today);
    const period = PERIODS.includes(Number(searchParams.get("days"))) ? Number(searchParams.get("days")) : 7;
    const type = searchParams.get("type") ?? "";

    function update(changes) {
        const next = new URLSearchParams(searchParams);
        Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
        setSearchParams(next, { replace: true });
    }

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const days = buildDays(start, period);
    const end = days[days.length - 1];
    const machines = data.machines
        .filter((m) => m.status !== "decommissioned" && (type === "" || m.type === type))
        .sort((a, b) => a.invNumber.localeCompare(b.invNumber));
    const loadById = indexById(utilization(machines, data.tasks, start, end));
    const totalLoad = machines.length ? Math.round(machines.reduce((s, m) => s + (loadById[m.id]?.percent ?? 0), 0) / machines.length) : 0;
    const lookup = { machines: indexById(data.machines), operators: indexById(data.operators), fields: indexById(data.fields) };

    return (
        <>
            <PageHeader
                title="График использования техники"
                subtitle={`${formatDate(start)} — ${formatDate(end)} · средняя загрузка ${totalLoad}%`}
            />

            <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                    <button type="button" className={btnSecondary} aria-label="Предыдущий период" onClick={() => update({ start: addDays(start, -period) })}>
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button type="button" className={btnSecondary} onClick={() => update({ start: "" })}>Сегодня</button>
                    <button type="button" className={btnSecondary} aria-label="Следующий период" onClick={() => update({ start: addDays(start, period) })}>
                        <ChevronRight className="h-4 w-4" />
                    </button>
                    <div className="ml-2 inline-flex rounded-lg border border-stone-300 p-0.5">
                        {PERIODS.map((p) => (
                            <button
                                key={p}
                                type="button"
                                onClick={() => update({ days: p === 7 ? "" : String(p) })}
                                className={`rounded-md px-3 py-1.5 text-sm ${period === p ? "bg-emerald-700 text-white" : "text-stone-600 hover:bg-stone-100"}`}
                            >
                                {p === 7 ? "Неделя" : "2 недели"}
                            </button>
                        ))}
                    </div>
                </div>
                <select aria-label="Вид техники" value={type} onChange={(e) => update({ type: e.target.value })} className={`${inputClass(false)} lg:w-64`}>
                    <option value="">Вся техника</option>
                    {toOptions(MACHINE_TYPES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            </div>

            {machines.length === 0 ? (
                <EmptyState title="Нет техники выбранного вида" />
            ) : (
                <ScheduleGrid machines={machines} tasks={data.tasks} days={days} today={today} selectedId={selected?.id} onSelect={setSelected} />
            )}

            <div className="mt-4"><ScheduleLegend /></div>

            {selected && (
                <div className="mt-6 max-w-2xl">
                    <TaskDetails task={selected} lookup={lookup} onClose={() => setSelected(null)} />
                </div>
            )}
        </>
    );
}

export default SchedulePage;
