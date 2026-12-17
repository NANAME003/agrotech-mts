import { MACHINE_STATUSES, TASK_STATUSES } from "../../data/dictionaries.js";

const DICTIONARIES = { machine: MACHINE_STATUSES, task: TASK_STATUSES };

// Цветная плашка статуса. kind — "machine" (состояние техники) или "task" (статус задания)
function StatusBadge({ kind = "machine", status }) {
    const item = DICTIONARIES[kind][status];
    if (!item) return <span className="text-xs text-gray-400">—</span>;
    return (
        <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${item.color}`}>
            {item.label}
        </span>
    );
}

export default StatusBadge;
