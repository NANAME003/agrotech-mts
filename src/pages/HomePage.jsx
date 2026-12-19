import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { useFarmData } from "../hooks/useFarmData.js";
import { WORK_TYPES } from "../data/dictionaries.js";
import { addDays, formatDate, todayISO } from "../utils/date.js";
import { formatHours } from "../utils/format.js";
import { indexById } from "../utils/filters.js";
import { averageUtilization, fleetSummary, tasksOnDate, upcomingService, utilization } from "../utils/stats.js";
import BarList from "../components/ui/BarList.jsx";
import { Alert, Loading } from "../components/ui/Feedback.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";
import StatCard from "../components/ui/StatCard.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { btnPrimary } from "../components/ui/styles.js";

// Главная страница: сводка по парку техники на сегодня
function HomePage() {
    const { data, loading, error, reload } = useFarmData(["machines", "tasks", "operators"]);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const today = todayISO();
    const monthFrom = addDays(today, -29); // последние 30 дней
    const machinesById = indexById(data.machines);
    const operatorsById = indexById(data.operators);
    const summary = fleetSummary(data.machines, data.tasks, today);
    const todayTasks = tasksOnDate(data.tasks, today);
    const service = upcomingService(data.machines);
    const load = utilization(data.machines, data.tasks, monthFrom, today).slice(0, 6);

    return (
        <>
            <PageHeader
                title="Обзор парка техники"
                subtitle={`Состояние на ${formatDate(today)}`}
                actions={
                    <Link to="/schedule" className={btnPrimary}>
                        График использования <ArrowRight className="h-4 w-4" />
                    </Link>
                }
            />

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Всего техники" value={summary.total} hint={`списано: ${summary.decommissioned}`} />
                <StatCard label="Свободна сегодня" value={summary.free} hint="исправна, без заданий" />
                <StatCard label="Занята заданиями" value={summary.busy} hint={`заданий сегодня: ${todayTasks.length}`} />
                <StatCard label="На ТО и в ремонте" value={summary.service} hint="недоступна для работ" />
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-stone-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-4 font-medium text-stone-900">Задания на сегодня</h2>
                    {todayTasks.length === 0 ? (
                        <p className="text-sm text-stone-500">На сегодня заданий нет.</p>
                    ) : (
                        <ul className="divide-y divide-stone-100">
                            {todayTasks.map((task) => (
                                <li key={task.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="min-w-0">
                                        <p className="flex items-center gap-2 font-medium text-stone-900">
                                            <span className={`h-2.5 w-2.5 shrink-0 rounded-sm ${WORK_TYPES[task.workType].color}`} />
                                            <span className="truncate">{task.title}</span>
                                        </p>
                                        <p className="text-xs text-stone-500">
                                            {machinesById[task.machineId]?.name} · {operatorsById[task.operatorId]?.fullName} · до {formatDate(task.endDate)}
                                        </p>
                                    </div>
                                    <StatusBadge kind="task" status={task.status} />
                                </li>
                            ))}
                        </ul>
                    )}
                </section>

                <section className="rounded-2xl border border-stone-200 bg-white p-5">
                    <h2 className="mb-4 flex items-center gap-2 font-medium text-stone-900">
                        <AlertTriangle className="h-4 w-4 text-amber-600" /> Требуется ТО
                    </h2>
                    {service.length === 0 ? (
                        <p className="text-sm text-stone-500">Вся техника обслужена вовремя.</p>
                    ) : (
                        <ul className="space-y-3">
                            {service.map((m) => (
                                <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                                    <Link to={`/machines/${m.id}`} className="truncate text-stone-800 hover:text-emerald-700">{m.name}</Link>
                                    <span className={`shrink-0 font-mono text-sm tabular-nums ${m.hoursLeft < 0 ? "text-red-700" : "text-amber-700"}`}>
                                        {m.hoursLeft < 0 ? `просрочено ${formatHours(-m.hoursLeft)}` : formatHours(m.hoursLeft)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>

            <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-5">
                <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-medium text-stone-900">Загрузка техники за 30 дней</h2>
                    <p className="text-sm text-stone-500">
                        средняя по парку: <span className="font-medium tabular-nums text-stone-900">{averageUtilization(data.machines, data.tasks, monthFrom, today)}%</span>
                    </p>
                </div>
                <BarList rows={load.map((r) => ({ label: r.name, value: r.percent }))} max={100} unit="%" />
            </section>
        </>
    );
}

export default HomePage;
