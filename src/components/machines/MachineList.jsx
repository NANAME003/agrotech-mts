import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { MACHINE_TYPES } from "../../data/dictionaries.js";
import StatusBadge from "../ui/StatusBadge.jsx";
import ServiceIndicator from "./ServiceIndicator.jsx";

// Отметка «Занята сегодня» для техники, у которой есть задание на текущую дату
function BusyMark({ busy }) {
    if (!busy) return null;
    return <span className="ml-1 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-800">занята сегодня</span>;
}

// Список техники. На широком экране — таблица, на телефоне — карточки (адаптивная вёрстка).
// busyIds — Set с id занятой техники; renderActions(machine) — кнопки для админ-панели (необязательно)
function MachineList({ machines, busyIds = new Set(), linkTo = (m) => `/machines/${m.id}`, renderActions }) {
    return (
        <>
            <div className="hidden overflow-x-auto rounded-2xl border border-gray-200 bg-white md:block">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 bg-stone-50 text-xs uppercase tracking-wide text-gray-500">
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
                    <tbody className="divide-y divide-gray-100">
                        {machines.map((m) => (
                            <tr key={m.id} className="hover:bg-stone-50">
                                <td className="px-4 py-3 font-mono text-xs text-gray-600">{m.invNumber}</td>
                                <td className="px-4 py-3">
                                    <Link to={linkTo(m)} className="font-medium text-gray-900 hover:text-emerald-700">
                                        {m.name}
                                    </Link>
                                    <p className="text-xs text-gray-500">{m.brand} · {m.location}</p>
                                </td>
                                <td className="px-4 py-3 text-gray-600">{MACHINE_TYPES[m.type]}</td>
                                <td className="px-4 py-3 text-gray-600">{m.year}</td>
                                <td className="px-4 py-3 text-right text-gray-600">{m.engineHours.toLocaleString("ru-RU")} м/ч</td>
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
                    <li key={m.id} className="rounded-2xl border border-gray-200 bg-white p-4">
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-mono text-xs text-gray-500">{m.invNumber}</p>
                                <Link to={linkTo(m)} className="font-semibold text-gray-900">{m.name}</Link>
                                <p className="text-xs text-gray-500">{MACHINE_TYPES[m.type]} · {m.year} г.</p>
                            </div>
                            <StatusBadge status={m.status} />
                        </div>
                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-600">
                            <span>{m.engineHours.toLocaleString("ru-RU")} м/ч</span>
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
