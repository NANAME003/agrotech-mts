import { Link } from "react-router-dom";
import { CalendarDays, Clock, MapPinned, Tractor, User, X } from "lucide-react";
import { WORK_TYPES } from "../../data/dictionaries.js";
import { daysInclusive, formatDate } from "../../utils/date.js";
import StatusBadge from "../ui/StatusBadge.jsx";

function Row({ icon: Icon, label, children }) {
    return (
        <div className="flex items-start gap-3 text-sm">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
            <span className="w-28 shrink-0 text-gray-500">{label}</span>
            <span className="text-gray-900">{children}</span>
        </div>
    );
}

// Подробная карточка производственного задания. lookup — { machines, operators, fields } по id
function TaskDetails({ task, lookup, onClose }) {
    const machine = lookup.machines[task.machineId];
    const operator = lookup.operators[task.operatorId];
    const field = lookup.fields?.[task.fieldId];

    return (
        <section className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{WORK_TYPES[task.workType].label}</p>
                    <h2 className="mt-0.5 text-lg font-semibold text-gray-900">{task.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                    <StatusBadge kind="task" status={task.status} />
                    {onClose && (
                        <button type="button" onClick={onClose} aria-label="Закрыть" className="rounded-lg p-1 text-gray-500 hover:bg-stone-100">
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
            <div className="mt-4 space-y-2.5">
                <Row icon={CalendarDays} label="Период">
                    {formatDate(task.startDate)} — {formatDate(task.endDate)} ({daysInclusive(task.startDate, task.endDate)} дн.)
                </Row>
                <Row icon={Clock} label="Плановые часы">{task.plannedHours} ч</Row>
                <Row icon={Tractor} label="Техника">
                    {machine ? <Link className="text-emerald-700 hover:underline" to={`/machines/${machine.id}`}>{machine.name} ({machine.invNumber})</Link> : "—"}
                </Row>
                <Row icon={User} label="Исполнитель">{operator ? `${operator.fullName}, ${operator.position.toLowerCase()}` : "—"}</Row>
                <Row icon={MapPinned} label="Место работ">{field ? `${field.name}${field.area ? `, ${field.area} га` : ""}` : "Территория МТС"}</Row>
            </div>
            {task.note && <p className="mt-4 rounded-lg bg-stone-50 p-3 text-sm text-gray-700">{task.note}</p>}
        </section>
    );
}

export default TaskDetails;
