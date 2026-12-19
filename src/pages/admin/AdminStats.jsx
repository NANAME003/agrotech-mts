import { useState } from "react";
import { useFarmData } from "../../hooks/useFarmData.js";
import { MACHINE_STATUSES, MACHINE_TYPES, TASK_STATUSES, WORK_TYPES } from "../../data/dictionaries.js";
import { addDays, formatDate, todayISO } from "../../utils/date.js";
import { formatNumber } from "../../utils/format.js";
import { averageUtilization, completionRate, countBy, hoursByOperator, hoursInPeriod, maintenanceCost, utilization } from "../../utils/stats.js";
import BarList from "../../components/ui/BarList.jsx";
import { Alert, Loading } from "../../components/ui/Feedback.jsx";
import { inputClass } from "../../components/ui/styles.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StackedBar from "../../components/ui/StackedBar.jsx";
import StatCard from "../../components/ui/StatCard.jsx";

const PERIOD_OPTIONS = [
    { days: 7, label: "7 дней" },
    { days: 30, label: "30 дней" },
    { days: 90, label: "90 дней" },
];

function Card({ title, note, className = "", children }) {
    return (
        <section className={`rounded-2xl border border-stone-200 bg-white p-5 ${className}`}>
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-medium text-stone-900">{title}</h2>
                {note && <p className="text-sm text-stone-500">{note}</p>}
            </div>
            {children}
        </section>
    );
}

// Строки диаграммы «количество по статусам» из справочника статусов
function statusRows(dictionary, counts) {
    return Object.entries(dictionary).map(([code, s]) => ({ label: s.label, value: counts[code] ?? 0, color: s.dot }));
}

// Статистические показатели использования техники за выбранный период
function AdminStats() {
    const { data, loading, error, reload } = useFarmData(["machines", "tasks", "operators", "maintenance"]);
    const [periodDays, setPeriodDays] = useState(30);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const to = todayISO();
    const from = addDays(to, -(periodDays - 1));
    const { machines, tasks, operators, maintenance } = data;

    const byMachineStatus = countBy(machines, "status");
    const byType = countBy(machines, "type");
    const average = averageUtilization(machines, tasks, from, to);
    const hoursByWork = Object.entries(WORK_TYPES)
        .map(([code, item]) => ({
            label: item.label,
            color: item.color,
            value: Math.round(
                tasks
                    .filter((t) => t.workType === code && t.status !== "cancelled")
                    .reduce((sum, t) => sum + hoursInPeriod(t, from, to), 0)
            ),
        }))
        .filter((row) => row.value > 0)
        .sort((a, b) => b.value - a.value);

    return (
        <>
            <PageHeader
                title="Статистика"
                subtitle={`Период: ${formatDate(from)} — ${formatDate(to)}`}
                actions={
                    <select aria-label="Период" value={periodDays} onChange={(e) => setPeriodDays(Number(e.target.value))} className={inputClass(false)}>
                        {PERIOD_OPTIONS.map((p) => <option key={p.days} value={p.days}>За {p.label}</option>)}
                    </select>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <StatCard label="Единиц техники" value={machines.length} hint={`исправно: ${byMachineStatus.ready ?? 0}`} />
                <StatCard label="Средняя загрузка" value={`${average}%`} hint="от фонда 8 ч в день" />
                <StatCard label="Выполнение заданий" value={`${completionRate(tasks)}%`} hint={`всего заданий: ${tasks.length}`} />
                <StatCard label="Исполнителей" value={operators.filter((o) => o.active).length} hint={`всего в базе: ${operators.length}`} />
                <StatCard label="Затраты на ТО" value={formatNumber(maintenanceCost(maintenance, from, to))} unit="руб." hint="за выбранный период" />
            </div>

            {/* Главная диаграмма — загрузка техники; рядом доли состояний парка и заданий */}
            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <Card title="Загрузка техники, %" note={`средняя по парку: ${average}%`} className="lg:col-span-2">
                    <BarList rows={utilization(machines, tasks, from, to).slice(0, 8).map((r) => ({ label: r.name, value: r.percent }))} max={100} unit="%" />
                </Card>
                <div className="grid content-start gap-6">
                    <Card title="Состояние парка техники">
                        <StackedBar rows={statusRows(MACHINE_STATUSES, byMachineStatus)} />
                    </Card>
                    <Card title="Задания по статусам">
                        <StackedBar rows={statusRows(TASK_STATUSES, countBy(tasks, "status"))} />
                    </Card>
                </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <Card title="Часы работ по видам">
                    <BarList rows={hoursByWork} unit=" ч" />
                </Card>
                <Card title="Нагрузка на исполнителей, ч">
                    <BarList rows={hoursByOperator(operators, tasks, from, to).map((r) => ({ label: r.name, value: r.hours }))} unit=" ч" color="bg-stone-400" />
                </Card>
                <Card title="Состав парка по видам">
                    <BarList
                        rows={Object.entries(byType).map(([code, n]) => ({ label: MACHINE_TYPES[code], value: n })).sort((a, b) => b.value - a.value)}
                        max={machines.length}
                        color="bg-stone-400"
                    />
                </Card>
            </div>
        </>
    );
}

export default AdminStats;
