import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { machinesApi } from "../../api/client.js";
import { useFarmData } from "../../hooks/useFarmData.js";
import { todayISO } from "../../utils/date.js";
import { filterMachines, sortMachines } from "../../utils/filters.js";
import { busyMachineIds } from "../../utils/stats.js";
import MachineFilters from "../../components/machines/MachineFilters.jsx";
import MachineList from "../../components/machines/MachineList.jsx";
import { Alert, EmptyState, Loading } from "../../components/ui/Feedback.jsx";
import { btnPrimary } from "../../components/ui/styles.js";
import PageHeader from "../../components/ui/PageHeader.jsx";

const DEFAULT_FILTERS = { search: "", type: "", status: "", sort: "invNumber" };

// Управление реестром техники: добавление, изменение, удаление
function AdminMachines() {
    const { data, loading, error, reload } = useFarmData(["machines", "tasks"]);
    const [filters, setFilters] = useState(DEFAULT_FILTERS);
    const [message, setMessage] = useState(null);

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    async function handleDelete(machine) {
        // Технику с заданиями удалять нельзя: пропала бы история работ. Её списывают.
        const linked = data.tasks.filter((t) => t.machineId === machine.id).length;
        if (linked > 0) {
            setMessage({ type: "error", text: `«${machine.name}» нельзя удалить: с ней связано заданий — ${linked}. Измените состояние на «Списана».` });
            return;
        }
        if (!window.confirm(`Удалить «${machine.name}» (${machine.invNumber}) из реестра?`)) return;
        try {
            await machinesApi.remove(machine.id);
            setMessage({ type: "success", text: `«${machine.name}» удалена из реестра` });
            reload();
        } catch (err) {
            setMessage({ type: "error", text: err.message });
        }
    }

    const visible = sortMachines(filterMachines(data.machines, filters), filters.sort);

    return (
        <>
            <PageHeader
                title="Техника"
                subtitle="Ведение реестра сельскохозяйственной техники"
                actions={<Link to="/admin/machines/new" className={btnPrimary}><Plus className="h-4 w-4" /> Добавить технику</Link>}
            />
            {message && <div className="mb-4"><Alert type={message.type}>{message.text}</Alert></div>}
            <MachineFilters
                filters={filters}
                onChange={(name, value) => setFilters((prev) => ({ ...prev, [name]: value }))}
                onReset={() => setFilters(DEFAULT_FILTERS)}
            />
            <div className="mt-4">
                {visible.length === 0 ? (
                    <EmptyState />
                ) : (
                    <MachineList
                        machines={visible}
                        busyIds={busyMachineIds(data.tasks, todayISO())}
                        renderActions={(m) => (
                            <div className="inline-flex gap-1">
                                <Link to={`/admin/machines/${m.id}/edit`} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100">Изменить</Link>
                                <button type="button" onClick={() => handleDelete(m)} className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50">Удалить</button>
                            </div>
                        )}
                    />
                )}
            </div>
        </>
    );
}

export default AdminMachines;
