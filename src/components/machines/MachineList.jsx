import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { MACHINE_TYPES } from "../../data/dictionaries.js";
import { formatHours } from "../../utils/format.js";
import StatusBadge, { StatusDot } from "../ui/StatusBadge.jsx";
import ServiceIndicator from "./ServiceIndicator.jsx";

// Отметка «Занята сегодня» для техники, у которой есть задание на текущую дату
function BusyMark({ busy }) {
    if (!busy) return null;
    return <span className="ml-3"><StatusDot color="bg-sky-600">занята сегодня</StatusDot></span>;
}

// Список техники. На широком экране — таблица, на телефоне — карточки (адаптивная вёрстка).
// busyIds — Set с id занятой техники; renderActions(machine) — кнопки для админ-панели (необязательно)
function MachineList({ machines, busyIds = new Set(), linkTo = (m) => `/machines/${m.id}`, renderActions }) {
    return (
        <>
            <div className="hidden overflow-x-auto rounded-2xl border border-stone-200 bg-white md:block">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                        <tr>
                            <th className="px-4 py-3">Инв. №</th>
                            <th className="px-4 py-3">Техника</th>
                            <th className="px-4 py-3">Вид</th>
                            <th className="px-4 py-3">Год</th>
                            <th className="px-4 py-3 text-right">Наработка</th>
                            <th className="px-4 py-3">До ТО</th>
                            <th className="px-4 py-3">Состояние</th>
                            {renderActions && <th className="px-4 py-3 text-right">Действия</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {machines.map((m) => (
                            <tr key={m.id} className="hover:bg-stone-50">
                                <td className="px-4 py-3 font-mono text-xs text-stone-600">{m.invNumber}</td>
                                <td className="px-4 py-3">
                                    <Link to={linkTo(m)} className="font-medium text-stone-900 hover:text-emerald-700">
                                        {m.name}
                                    </Link>
                                    <p className="text-xs text-stone-500">{m.brand} · {m.location}</p>
                                </td>
                                <td className="px-4 py-3 text-stone-600">{MACHINE_TYPES[m.type]}</td>
                                <td className="px-4 py-3 text-stone-600">{m.year}</td>
                                <td className="whitespace-nowrap px-4 py-3 text-right font-mono tabular-nums text-stone-600">{formatHours(m.engineHours)}</td>
                                <td className="px-4 py-3"><ServiceIndicator machine={m} /></td>
                                <td className="px-4 py-3">
                                    <StatusBadge status={m.status} />
                                    <BusyMark busy={busyIds.has(m.id)} />
                                </td>
                                {renderActions && <td className="px-4 py-3 text-right">{renderActions(m)}</td>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 md:hidden">
                {machines.map((m) => (
                    <li key={m.id} className="rounded-2xl border border-stone-200 bg-white p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-mono text-xs text-stone-500">{m.invNumber}</p>
                                <Link to={linkTo(m)} className="font-medium text-stone-900">{m.name}</Link>
                                <p className="text-xs text-stone-500">{MACHINE_TYPES[m.type]} · {m.year} г.</p>
                            </div>
                            <StatusBadge status={m.status} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600">
                            <span className="font-mono tabular-nums">{formatHours(m.engineHours)}</span>
                            <span>ТО: <ServiceIndicator machine={m} /></span>
                            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{m.location}</span>
                            <BusyMark busy={busyIds.has(m.id)} />
                        </div>
                        {renderActions && <div className="mt-3 flex gap-2">{renderActions(m)}</div>}
                    </li>
                ))}
            </ul>
        </>
    );
}

export default MachineList;
