import { MACHINE_STATUSES, TASK_STATUSES } from "../../data/dictionaries.js";

const DICTIONARIES = { machine: MACHINE_STATUSES, task: TASK_STATUSES };

// Состояние: цветная точка и подпись. color — класс фона точки
export function StatusDot({ color, children }) {
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-stone-700">
            <span className={`h-2 w-2 shrink-0 rounded-full ${color}`} />
            {children}
        </span>
    );
}

// Статус техники (kind="machine") или задания (kind="task")
function StatusBadge({ kind = "machine", status }) {
    const item = DICTIONARIES[kind][status];
    if (!item) return <span className="text-xs text-stone-400">—</span>;
    return <StatusDot color={item.dot}>{item.label}</StatusDot>;
}

export default StatusBadge;
