import { useState } from "react";
import { ClipboardCheck, Gauge, Tractor, Users, Wallet } from "lucide-react";
import { useFarmData } from "../../hooks/useFarmData.js";
import { MACHINE_STATUSES, MACHINE_TYPES, TASK_STATUSES, WORK_TYPES } from "../../data/dictionaries.js";
import { addDays, formatDate, todayISO } from "../../utils/date.js";
import { averageUtilization, completionRate, countBy, hoursByOperator, hoursInPeriod, maintenanceCost, utilization } from "../../utils/stats.js";
import BarList from "../../components/ui/BarList.jsx";
import { Alert, Loading } from "../../components/ui/Feedback.jsx";
import { inputClass } from "../../components/ui/styles.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import StatCard from "../../components/ui/StatCard.jsx";

const PERIOD_OPTIONS = [
    { days: 7, label: "7 дней" },
    { days: 30, label: "30 дней" },
    { days: 90, label: "90 дней" },
];

function Card({ title, children }) {
    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <h2 className="mb-4 font-semibold text-gray-900">{title}</h2>
            {children}
        </section>
    );
}

// Строки диаграммы «количество по статусам» из справочника статусов
function statusRows(dictionary, counts) {
    return Object.entries(dictionary).map(([code, s]) => ({ label: s.label, value: counts[code] ?? 0, color: s.bar }));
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
                <StatCard icon={Tractor} label="Единиц техники" value={machines.length} hint={`исправно: ${byMachineStatus.ready ?? 0}`} />
                <StatCard icon={Gauge} label="Средняя загрузка" value={`${averageUtilization(machines, tasks, from, to)}%`} hint="от сменного фонда 8 ч/день" color="bg-indigo-50 text-indigo-700" />
                <StatCard icon={ClipboardCheck} label="Выполнение заданий" value={`${completionRate(tasks)}%`} hint={`всего заданий: ${tasks.length}`} color="bg-sky-50 text-sky-700" />
                <StatCard icon={Users} label="Исполнителей" value={operators.filter((o) => o.active).length} hint={`всего в базе: ${operators.length}`} color="bg-stone-100 text-gray-700" />
                <StatCard icon={Wallet} label="Затраты на ТО" value={`${maintenanceCost(maintenance, from, to).toLocaleString("ru-RU")} р.`} hint="за выбранный период" color="bg-amber-50 text-amber-700" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <Card title="Загрузка техники, %">
                    <BarList rows={utilization(machines, tasks, from, to).slice(0, 8).map((r) => ({ label: r.name, value: r.percent }))} max={100} unit="%" />
                </Card>
                <Card title="Часы работ по видам">
                    <BarList rows={hoursByWork} unit=" ч" />
                </Card>
                <Card title="Состояние парка техники">
                    <BarList rows={statusRows(MACHINE_STATUSES, byMachineStatus)} max={machines.length} />
                </Card>
                <Card title="Задания по статусам">
                    <BarList rows={statusRows(TASK_STATUSES, countBy(tasks, "status"))} max={tasks.length} />
                </Card>
                <Card title="Нагрузка на исполнителей, ч">
                    <BarList rows={hoursByOperator(operators, tasks, from, to).map((r) => ({ label: r.name, value: r.hours }))} unit=" ч" />
                </Card>
                <Card title="Состав парка по видам">
                    <BarList
                        rows={Object.entries(byType).map(([code, n]) => ({ label: MACHINE_TYPES[code], value: n })).sort((a, b) => b.value - a.value)}
                        max={machines.length}
                    />
                </Card>
            </div>
        </>
    );
}

export default AdminStats;
