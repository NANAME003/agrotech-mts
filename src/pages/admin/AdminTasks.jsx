import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { machinesApi, tasksApi } from "../../api/client.js";
import { useFarmData } from "../../hooks/useFarmData.js";
import { TASK_STATUSES, WORK_TYPES, toOptions } from "../../data/dictionaries.js";
import { filterTasks, indexById } from "../../utils/filters.js";
import { countBy } from "../../utils/stats.js";
import TaskTable from "../../components/tasks/TaskTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/ui/Feedback.jsx";
import { btnPrimary, inputClass } from "../../components/ui/styles.js";
import PageHeader from "../../components/ui/PageHeader.jsx";

const DEFAULT_FILTERS = { search: "", status: "", workType: "" };

// Производственные задания: распределение техники и исполнителей, смена статусов
function AdminTasks() {
    const { data, loading, error, reload } = useFarmData(["tasks", "machines", "operators"]);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [message, setMessage] = useState(null);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const lookup = { machines: indexById(data.machines), operators: indexById(data.operators) };
    const counts = countBy(data.tasks, "status");
    const visible = filterTasks(data.tasks, filters, lookup);
    const setFilter = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));

    async function handleStatusChange(task, status) {
        try {
            await tasksApi.update(task.id, { status });
            // Завершённое задание добавляет плановые часы к наработке техники
            if (status === "done") {
                const machine = lookup.machines[task.machineId];
                await machinesApi.update(machine.id, { engineHours: machine.engineHours + task.plannedHours });
            }
            setMessage({ type: "success", text: `«${task.title}»: статус «${TASK_STATUSES[status].label}»` });
            reload();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    }

    async function handleDelete(task) {
        if (!window.confirm(`Удалить задание «${task.title}»?`)) return;
        try {
            await tasksApi.remove(task.id);
            setMessage({ type: "success", text: `Задание «${task.title}» удалено` });
            reload();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    }

    const tabs = [{ value: "", label: "Все", count: data.tasks.length }, ...toOptions(TASK_STATUSES).map((o) => ({ ...o, count: counts[o.value] ?? 0 }))];

    return (
        <>
            <PageHeader
                title="Производственные задания"
                subtitle="Распределение техники и исполнителей по работам"
                actions={<Link to="/admin/tasks/new" className={btnPrimary}><Plus className="h-4 w-4" /> Новое задание</Link>}
            />
            {message && <div className="mb-4"><Alert type={message.type}>{message.text}</Alert></div>}

            <div className="mb-4 flex gap-1 overflow-x-auto">
                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => setFilter("status", tab.value)}
                        className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm ${
                            filters.status === tab.value ? "bg-white font-medium text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-900"
                        }`}
                    >
                        {tab.label} <span className="ml-1 text-xs text-stone-400">{tab.count}</span>
                    </button>
                ))}
            </div>

            <div className="mb-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
                <label className="relative">
                    <span className="sr-only">Поиск</span>
                    <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                    <input
                        type="search"
                        value={filters.search}
                        onChange={(e) => setFilter("search", e.target.value)}
                        placeholder="Название задания, техника, исполнитель"
                        className={`${inputClass(false)} pl-9`}
                    />
                </label>
                <select aria-label="Вид работ" value={filters.workType} onChange={(e) => setFilter("workType", e.target.value)} className={inputClass(false)}>
                    <option value="">Все виды работ</option>
                    {toOptions(WORK_TYPES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
            </div>

            {visible.length === 0 ? (
                <EmptyState hint="Измените фильтр или создайте новое задание" />
            ) : (
                <TaskTable tasks={visible} lookup={lookup} onStatusChange={handleStatusChange} onDelete={handleDelete} />
            )}
        </>
    );
}

export default AdminTasks;
