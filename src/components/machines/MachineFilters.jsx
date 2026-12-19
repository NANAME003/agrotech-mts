import { Search } from "lucide-react";
import { MACHINE_STATUSES, MACHINE_TYPES, toOptions } from "../../data/dictionaries.js";
import { MACHINE_SORT_OPTIONS } from "../../utils/filters.js";
import { inputClass } from "../ui/styles.js";

// Панель поиска и фильтров реестра. filters — текущие значения, onChange(имяПоля, значение)
function MachineFilters({ filters, onChange, onReset }) {
    return (
        <div className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <label className="relative">
                <span className="sr-only">Поиск</span>
                <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                <input
                    type="search"
                    value={filters.search}
                    onChange={(e) => onChange("search", e.target.value)}
                    placeholder="Инв. номер, модель, марка, место"
                    className={`${inputClass(false)} pl-9`}
                />
            </label>
            <select aria-label="Вид техники" value={filters.type} onChange={(e) => onChange("type", e.target.value)} className={inputClass(false)}>
                <option value="">Все виды</option>
                {toOptions(MACHINE_TYPES).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            <select aria-label="Состояние" value={filters.status} onChange={(e) => onChange("status", e.target.value)} className={inputClass(false)}>
                <option value="">Любое состояние</option>
                {toOptions(MACHINE_STATUSES).map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            <select aria-label="Сортировка" value={filters.sort} onChange={(e) => onChange("sort", e.target.value)} className={inputClass(false)}>
                {MACHINE_SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                ))}
            </select>
            <button type="button" onClick={onReset} className="rounded-lg px-3 py-2 text-sm text-stone-600 hover:bg-stone-100">
                Сбросить
            </button>
        </div>
    );
}

export default MachineFilters;
