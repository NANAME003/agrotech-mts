import { formatNumber } from "../../utils/format.js";

// Доли одного целого: одна полоса, разделённая на части, и подпись к каждой части.
// rows: [{ label, value, color }], color — класс Tailwind фона (например, "bg-emerald-600")
function StackedBar({ rows, emptyText = "Нет данных" }) {
    const total = rows.reduce((sum, r) => sum + r.value, 0);
    if (total === 0) return <p className="py-6 text-center text-sm text-stone-500">{emptyText}</p>;

    return (
        <div>
            <div className="flex h-3 gap-0.5 overflow-hidden rounded-full bg-stone-100">
                {rows.filter((r) => r.value > 0).map((r) => (
                    <div key={r.label} className={r.color} style={{ width: `${(r.value / total) * 100}%` }} title={`${r.label}: ${r.value}`} />
                ))}
            </div>
            <ul className="mt-4 space-y-2 text-sm">
                {rows.map((r) => (
                    <li key={r.label} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2 text-stone-600">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${r.color}`} />
                            {r.label}
                        </span>
                        <span className="font-medium tabular-nums text-stone-900">{formatNumber(r.value)}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default StackedBar;
