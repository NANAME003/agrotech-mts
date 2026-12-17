import { WORK_TYPES } from "../../data/dictionaries.js";

// Легенда графика: какой цвет соответствует какому виду работ
function ScheduleLegend() {
    return (
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-gray-600">
            {Object.entries(WORK_TYPES).map(([code, item]) => (
                <li key={code} className="flex items-center gap-1.5">
                    <span className={`h-3 w-3 rounded ${item.color}`} />
                    {item.label}
                </li>
            ))}
            <li className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-gray-500 opacity-60" />
                бледная полоса — задание выполнено
            </li>
        </ul>
    );
}

export default ScheduleLegend;
