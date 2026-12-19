import { Link } from "react-router-dom";
import { WORK_TYPES } from "../../data/dictionaries.js";
import { formatDate } from "../../utils/date.js";
import StatusBadge from "../ui/StatusBadge.jsx";

// Следующий статус задания для быстрой кнопки в таблице
const NEXT_STATUS = {
    planned: { status: "in_progress", label: "Начать" },
    in_progress: { status: "done", label: "Завершить" },
};

// Таблица производственных заданий для админ-панели.
// lookup — { machines, operators } по id; onStatusChange(task, status); onDelete(task)
function TaskTable({ tasks, lookup, onStatusChange, onDelete }) {
    return (
        <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            <table className="w-full min-w-[880px] text-left text-sm">
                <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                    <tr>
                        <th className="px-4 py-3">Задание</th>
                        <th className="px-4 py-3">Период</th>
                        <th className="px-4 py-3">Техника</th>
                        <th className="px-4 py-3">Исполнитель</th>
                        <th className="px-4 py-3 text-right">Часы</th>
                        <th className="px-4 py-3">Статус</th>
                        <th className="px-4 py-3 text-right">Действия</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                    {tasks.map((task) => {
                        const machine = lookup.machines[task.machineId];
                        const operator = lookup.operators[task.operatorId];
                        const next = NEXT_STATUS[task.status];
                        return (
                            <tr key={task.id} className="hover:bg-stone-50">
                                <td className="px-4 py-3">
                                    <p className="font-medium text-stone-900">{task.title}</p>
                                    <p className="flex items-center gap-1.5 text-xs text-stone-500">
                                        <span className={`h-2 w-2 rounded-sm ${WORK_TYPES[task.workType].color}`} />
                                        {WORK_TYPES[task.workType].label}
                                    </p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-stone-600">
                                    {formatDate(task.startDate)}
                                    <br />
                                    {formatDate(task.endDate)}
                                </td>
                                <td className="px-4 py-3 text-stone-600">
                                    {machine ? <>{machine.name}<p className="font-mono text-xs text-stone-400">{machine.invNumber}</p></> : "—"}
                                </td>
                                <td className="px-4 py-3 text-stone-600">{operator?.fullName ?? "—"}</td>
                                <td className="px-4 py-3 text-right text-stone-600">{task.plannedHours}</td>
                                <td className="px-4 py-3"><StatusBadge kind="task" status={task.status} /></td>
                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                    <div className="inline-flex gap-1">
                                        {next && (
                                            <button
                                                type="button"
                                                onClick={() => onStatusChange(task, next.status)}
                                                className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                                            >
                                                {next.label}
                                            </button>
                                        )}
                                        <Link to={`/admin/tasks/${task.id}/edit`} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100">
                                            Изменить
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(task)}
                                            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50"
                                        >
                                            Удалить
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

export default TaskTable;
