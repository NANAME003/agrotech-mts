// Горизонтальная диаграмма на чистом CSS.
// rows: [{ label, value, color? }], max — значение, принимаемое за 100 %, unit — единица измерения
function BarList({ rows, max, unit = "", emptyText = "Нет данных" }) {
    if (rows.length === 0) return <p className="py-6 text-center text-sm text-gray-500">{emptyText}</p>;
    const top = max ?? Math.max(...rows.map((r) => r.value), 1);

    return (
        <ul className="space-y-3">
            {rows.map((row) => (
                <li key={row.label}>
                    <div className="mb-1 flex justify-between gap-3 text-sm">
                        <span className="truncate text-gray-700">{row.label}</span>
                        <span className="shrink-0 font-medium text-gray-900">
                            {row.value}
                            {unit}
                        </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-stone-100">
                        <div
                            className={`h-2.5 rounded-full ${row.color ?? "bg-emerald-600"}`}
                            style={{ width: `${Math.max(2, (row.value / top) * 100)}%` }}
                        />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default BarList;
