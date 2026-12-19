import { useState } from "react";
import { Plus } from "lucide-react";
import { operatorsApi } from "../../api/client.js";
import { useFarmData } from "../../hooks/useFarmData.js";
import { todayISO } from "../../utils/date.js";
import { tasksOnDate } from "../../utils/stats.js";
import OperatorForm from "../../components/operators/OperatorForm.jsx";
import { Alert, Loading } from "../../components/ui/Feedback.jsx";
import { btnPrimary } from "../../components/ui/styles.js";
import PageHeader from "../../components/ui/PageHeader.jsx";
import { StatusDot } from "../../components/ui/StatusBadge.jsx";

// Исполнители (механизаторы, комбайнёры, водители): список и форма добавления/изменения
function AdminOperators() {
    const { data, loading, error, reload } = useFarmData(["operators", "tasks"]);
    const [editing, setEditing] = useState(null); // null — форма закрыта, {} — новый, объект — изменение
    const [message, setMessage] = useState(null);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const busyToday = new Set(tasksOnDate(data.tasks, todayISO()).map((t) => t.operatorId));

    async function handleSubmit(payload) {
        if (editing.id) await operatorsApi.update(editing.id, payload);
        else await operatorsApi.create(payload);
        setMessage({ type: "success", text: `Исполнитель «${payload.fullName}» сохранён` });
        setEditing(null);
        reload();
    }

    async function handleDelete(operator) {
        const linked = data.tasks.filter((t) => t.operatorId === operator.id).length;
        if (linked > 0) {
            setMessage({ type: "error", text: `Нельзя удалить: у исполнителя есть задания (${linked}). Снимите отметку «Работает».` });
            return;
        }
        if (!window.confirm(`Удалить исполнителя «${operator.fullName}»?`)) return;
        await operatorsApi.remove(operator.id);
        setMessage({ type: "success", text: "Исполнитель удалён" });
        reload();
    }

    return (
        <>
            <PageHeader
                title="Исполнители"
                subtitle={`Работают: ${data.operators.filter((o) => o.active).length} из ${data.operators.length}`}
                actions={<button type="button" className={btnPrimary} onClick={() => setEditing({})}><Plus className="h-4 w-4" /> Добавить</button>}
            />
            {message && <div className="mb-4"><Alert type={message.type}>{message.text}</Alert></div>}
            {editing && (
                <div className="mb-6">
                    {/* key пересоздаёт форму при переходе к другому исполнителю */}
                    <OperatorForm key={editing.id ?? "new"} initial={editing} operators={data.operators} onSubmit={handleSubmit} onCancel={() => setEditing(null)} />
                </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
                <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="border-b border-stone-200 bg-stone-50 text-xs font-medium text-stone-500">
                        <tr>
                            <th className="px-4 py-3">ФИО</th>
                            <th className="px-4 py-3">Должность</th>
                            <th className="px-4 py-3">Телефон</th>
                            <th className="px-4 py-3">Категории</th>
                            <th className="px-4 py-3">Заданий</th>
                            <th className="px-4 py-3">Состояние</th>
                            <th className="px-4 py-3 text-right">Действия</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                        {data.operators.map((o) => (
                            <tr key={o.id} className={`hover:bg-stone-50 ${o.active ? "" : "text-stone-400"}`}>
                                <td className="px-4 py-3 font-medium">{o.fullName}</td>
                                <td className="px-4 py-3">{o.position}</td>
                                <td className="whitespace-nowrap px-4 py-3">{o.phone}</td>
                                <td className="px-4 py-3">{o.category}</td>
                                <td className="px-4 py-3">{data.tasks.filter((t) => t.operatorId === o.id).length}</td>
                                <td className="px-4 py-3">
                                    {!o.active ? (
                                        <StatusDot color="bg-stone-300">не работает</StatusDot>
                                    ) : busyToday.has(o.id) ? (
                                        <StatusDot color="bg-sky-600">на задании</StatusDot>
                                    ) : (
                                        <StatusDot color="bg-emerald-600">свободен</StatusDot>
                                    )}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-right">
                                    <button type="button" onClick={() => setEditing(o)} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100">Изменить</button>
                                    <button type="button" onClick={() => handleDelete(o)} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50">Удалить</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}

export default AdminOperators;
