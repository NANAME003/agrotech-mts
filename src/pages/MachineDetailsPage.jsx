import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Pencil } from "lucide-react";
import { machinesApi, maintenanceApi } from "../api/client.js";
import { useFarmData } from "../hooks/useFarmData.js";
import { MACHINE_TYPES, WORK_TYPES } from "../data/dictionaries.js";
import { formatDate } from "../utils/date.js";
import { formatHours, formatMoney } from "../utils/format.js";
import { indexById } from "../utils/filters.js";
import { hoursToService } from "../utils/stats.js";
import MaintenanceForm from "../components/machines/MaintenanceForm.jsx";
import ServiceIndicator from "../components/machines/ServiceIndicator.jsx";
import TaskDetails from "../components/tasks/TaskDetails.jsx";
import { Alert, Loading } from "../components/ui/Feedback.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";

function Info({ label, children }) {
    return (
        <div>
            <dt className="text-xs text-stone-500">{label}</dt>
            <dd className="mt-0.5 font-medium tabular-nums text-stone-900">{children}</dd>
        </div>
    );
}

// Карточка единицы техники: характеристики, состояние, задания и журнал ТО
function MachineDetailsPage() {
    const { id } = useParams(); // id техники из адреса /machines/:id
    const { data, loading, error, reload } = useFarmData(["machines", "tasks", "operators", "fields", "maintenance"]);
    const [selectedTask, setSelectedTask] = useState(null);
    const [message, setMessage] = useState(null);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const machine = data.machines.find((m) => m.id === Number(id));
    if (!machine) {
        return (
            <div className="space-y-4">
                <Alert>Техника с номером {id} не найдена.</Alert>
                <Link to="/machines" className="text-sm text-emerald-700 hover:underline">← Вернуться в реестр</Link>
            </div>
        );
    }

    const lookup = { machines: indexById(data.machines), operators: indexById(data.operators), fields: indexById(data.fields) };
    const tasks = data.tasks.filter((t) => t.machineId === machine.id).sort((a, b) => b.startDate.localeCompare(a.startDate));
    const records = data.maintenance.filter((r) => r.machineId === machine.id);
    const hoursWorked = tasks.filter((t) => t.status === "done").reduce((sum, t) => sum + t.plannedHours, 0);

    // Запись в журнал ТО: сохраняем запись и обновляем наработку и состояние техники
    async function handleMaintenance({ record, restore }) {
        await maintenanceApi.create(record);
        const changes = { engineHours: Math.max(machine.engineHours, record.engineHours) };
        if (record.kind !== "Ремонт") changes.lastServiceHours = record.engineHours;
        if (restore) changes.status = "ready";
        await machinesApi.update(machine.id, changes);
        setMessage(`Запись «${record.kind}» от ${formatDate(record.date)} добавлена`);
        reload();
    }

    return (
        <div className="space-y-6">
            <Link to="/machines" className="inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900">
                <ArrowLeft className="h-4 w-4" /> Реестр техники
            </Link>

            <section className="rounded-2xl border border-stone-200 bg-white p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <p className="font-mono text-sm text-stone-500">{machine.invNumber}</p>
                        <h1 className="text-2xl font-medium text-stone-900 md:text-3xl">{machine.name}</h1>
                        <p className="text-sm text-stone-500">{MACHINE_TYPES[machine.type]} · {machine.brand}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <StatusBadge status={machine.status} />
                        <Link to={`/admin/machines/${machine.id}/edit`} className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-700 hover:bg-stone-50">
                            <Pencil className="h-4 w-4" /> Изменить
                        </Link>
                    </div>
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    <Info label="Год выпуска">{machine.year}</Info>
                    <Info label="Мощность">{machine.power ? `${machine.power} л.с.` : "прицепная"}</Info>
                    <Info label="Наработка"><span className="font-mono">{formatHours(machine.engineHours)}</span></Info>
                    <Info label="Интервал ТО"><span className="font-mono">{formatHours(machine.serviceInterval)}</span></Info>
                    <Info label="Следующее ТО"><ServiceIndicator machine={machine} /></Info>
                    <Info label="Место стоянки">{machine.location}</Info>
                </dl>
                {machine.status !== "decommissioned" && (
                    <div className="mt-5">
                        <div className="mb-1 flex justify-between text-xs text-stone-500">
                            <span>Ресурс до ТО</span>
                            <span className="tabular-nums">выполнено работ: {hoursWorked} ч</span>
                        </div>
                        <div className="h-2 rounded-full bg-stone-100">
                            <div
                                className={`h-2 rounded-full ${hoursToService(machine) < 0 ? "bg-red-500" : "bg-emerald-600"}`}
                                style={{ width: `${Math.min(100, Math.max(0, ((machine.engineHours - machine.lastServiceHours) / machine.serviceInterval) * 100))}%` }}
                            />
                        </div>
                    </div>
                )}
            </section>

            <div className="grid gap-6 lg:grid-cols-2">
                <section className="rounded-2xl border border-stone-200 bg-white p-5">
                    <h2 className="mb-3 font-medium text-stone-900">Производственные задания ({tasks.length})</h2>
                    {tasks.length === 0 ? (
                        <p className="text-sm text-stone-500">Заданий нет.</p>
                    ) : (
                        <ul className="divide-y divide-stone-100">
                            {tasks.map((task) => (
                                <li key={task.id}>
                                    <button type="button" onClick={() => setSelectedTask(task)} className="flex w-full items-center justify-between gap-3 py-2.5 text-left hover:bg-stone-50">
                                        <span className="min-w-0">
                                            <span className="flex items-center gap-2 text-sm font-medium text-stone-900">
                                                <span className={`h-2 w-2 shrink-0 rounded-sm ${WORK_TYPES[task.workType].color}`} />
                                                <span className="truncate">{task.title}</span>
                                            </span>
                                            <span className="text-xs text-stone-500">{formatDate(task.startDate)} — {formatDate(task.endDate)}</span>
                                        </span>
                                        <StatusBadge kind="task" status={task.status} />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {selectedTask && <div className="mt-4"><TaskDetails task={selectedTask} lookup={lookup} onClose={() => setSelectedTask(null)} /></div>}
                </section>

                <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
                    <h2 className="font-medium text-stone-900">Журнал ТО и ремонтов</h2>
                    {message && <Alert type="success">{message}</Alert>}
                    {machine.status !== "decommissioned" && <MaintenanceForm machine={machine} onSubmit={handleMaintenance} />}
                    {records.length === 0 ? (
                        <p className="text-sm text-stone-500">Записей нет.</p>
                    ) : (
                        <ul className="divide-y divide-stone-100 border-t border-stone-100">
                            {records.map((r) => (
                                <li key={r.id} className="flex justify-between gap-3 py-2.5 text-sm">
                                    <span>
                                        <span className="font-medium text-stone-900">{r.kind}</span> · {formatDate(r.date)} · <span className="font-mono tabular-nums">{formatHours(r.engineHours)}</span>
                                        <span className="block text-xs text-stone-500">{r.description}</span>
                                    </span>
                                    <span className="shrink-0 tabular-nums text-stone-700">{formatMoney(r.cost)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </div>
    );
}

export default MachineDetailsPage;
