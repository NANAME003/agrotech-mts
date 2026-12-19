import { formatNumber } from "../../utils/format.js";

// Горизонтальная диаграмма на чистом CSS.
// rows: [{ label, value, color? }], max — значение, принимаемое за 100 %, unit — единица измерения,
// color — цвет полос по умолчанию: зелёный для главной диаграммы, серый для второстепенных
function BarList({ rows, max, unit = "", color = "bg-emerald-600", emptyText = "Нет данных" }) {
    if (rows.length === 0) return <p className="py-6 text-center text-sm text-stone-500">{emptyText}</p>;
    const top = max ?? Math.max(...rows.map((r) => r.value), 1);

    return (
        <ul className="space-y-3">
            {rows.map((row) => (
                <li key={row.label}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                        <span className="truncate text-stone-600">{row.label}</span>
                        <span className="shrink-0 font-medium tabular-nums text-stone-900">
                            {formatNumber(row.value)}
                            {unit}
                        </span>
                    </div>
                    <div className="h-2 rounded-full bg-stone-100">
                        <div
                            className={`h-2 rounded-full ${row.color ?? color}`}
                            style={{ width: `${Math.max(2, (row.value / top) * 100)}%` }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default BarList;
