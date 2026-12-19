import { formatHours } from "../../utils/format.js";
import { hoursToService, serviceState } from "../../utils/stats.js";

const STYLES = {
    ok: "text-stone-600",
    soon: "font-medium text-amber-700",
    overdue: "font-medium text-red-700",
};

// Показывает, сколько моточасов осталось до ТО. Жёлтый — скоро, красный — просрочено
function ServiceIndicator({ machine }) {
    if (machine.status === "decommissioned") return <span className="text-stone-400">—</span>;
    const left = hoursToService(machine);
    const state = serviceState(machine);
    return (
        <span className={STYLES[state]} title="Моточасов до планового ТО">
            {state === "overdue" ? `просрочено на ${formatHours(-left)}` : `через ${formatHours(left)}`}
        </span>
    );
}

export default ServiceIndicator;
