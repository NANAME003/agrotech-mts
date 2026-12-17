import { hoursToService, serviceState } from "../../utils/stats.js";

const STYLES = {
    ok: "text-gray-600",
    soon: "font-medium text-amber-700",
    overdue: "font-medium text-red-700",
};

// Показывает, сколько моточасов осталось до ТО. Жёлтый — скоро, красный — просрочено
function ServiceIndicator({ machine }) {
    if (machine.status === "decommissioned") return <span className="text-gray-400">—</span>;
    const left = hoursToService(machine);
    const state = serviceState(machine);
    return (
        <span className={STYLES[state]} title="Моточасов до планового ТО">
            {state === "overdue" ? `просрочено на ${-left} м/ч` : `через ${left} м/ч`}
        </span>
    );
}

export default ServiceIndicator;
