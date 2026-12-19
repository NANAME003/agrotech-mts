// Карточка показателя: подпись, значение (с единицей мельче) и пояснение
function StatCard({ label, value, unit, hint }) {
    return (
        <div className="rounded-2xl border border-stone-200 bg-white p-5">
            <p className="text-sm text-stone-600">{label}</p>
            <p className="mt-2 whitespace-nowrap text-3xl font-medium tabular-nums text-stone-900">
                {value}
                {unit && <span className="ml-1 text-base text-stone-500">{unit}</span>}
            </p>
            {hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
        </div>
    );
}

export default StatCard;
