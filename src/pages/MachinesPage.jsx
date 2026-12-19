import { useSearchParams } from "react-router-dom";
import { useFarmData } from "../hooks/useFarmData.js";
import { todayISO } from "../utils/date.js";
import { filterMachines, sortMachines } from "../utils/filters.js";
import { busyMachineIds, countBy } from "../utils/stats.js";
import { MACHINE_STATUSES } from "../data/dictionaries.js";
import MachineFilters from "../components/machines/MachineFilters.jsx";
import MachineList from "../components/machines/MachineList.jsx";
import { Alert, EmptyState, Loading } from "../components/ui/Feedback.jsx";
import PageHeader from "../components/ui/PageHeader.jsx";

const DEFAULT_FILTERS = { search: "", type: "", status: "", sort: "invNumber" };

// Реестр сельскохозяйственной техники.
// Значения фильтров хранятся в адресе страницы (?type=tractor&status=ready),
// поэтому ссылку с выбранными фильтрами можно сохранить или отправить коллеге.
function MachinesPage() {
    const { data, loading, error, reload } = useFarmData(["machines", "tasks"]);
    const [searchParams, setSearchParams] = useSearchParams();
    const filters = Object.fromEntries(
        Object.entries(DEFAULT_FILTERS).map(([key, value]) => [key, searchParams.get(key) ?? value])
    );

    function handleChange(name, value) {
        const next = new URLSearchParams(searchParams);
        if (value === DEFAULT_FILTERS[name]) next.delete(name);
        else next.set(name, value);
        setSearchParams(next, { replace: true });
    }

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const visible = sortMachines(filterMachines(data.machines, filters), filters.sort);
    const byStatus = countBy(data.machines, "status");

    return (
        <>
            <PageHeader
                title="Реестр сельскохозяйственной техники"
                subtitle={`Единиц техники: ${data.machines.length} · ${Object.entries(MACHINE_STATUSES)
                    .map(([code, s]) => `${s.lower}: ${byStatus[code] ?? 0}`)
                    .join(" · ")}`}
            />
            <MachineFilters filters={filters} onChange={handleChange} onReset={() => setSearchParams({})} />
            <p className="my-3 text-sm text-stone-500">Найдено: {visible.length}</p>
            {visible.length === 0 ? (
                <EmptyState hint="Измените условия поиска или сбросьте фильтры" />
            ) : (
                <MachineList machines={visible} busyIds={busyMachineIds(data.tasks, todayISO())} />
            )}
        </>
    );
}

export default MachinesPage;
