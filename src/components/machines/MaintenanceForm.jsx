import { useState } from "react";
import { Plus } from "lucide-react";
import { MAINTENANCE_KINDS } from "../../data/dictionaries.js";
import { todayISO } from "../../utils/date.js";
import { hasErrors, validateMaintenance } from "../../utils/validation.js";
import { Alert } from "../ui/Feedback.jsx";
import FormField from "../ui/FormField.jsx";
import { btnPrimary, inputClass } from "../ui/styles.js";

// Форма записи в журнал ТО и ремонтов для одной единицы техники
function MaintenanceForm({ machine, onSubmit }) {
    const [values, setValues] = useState({
        date: todayISO(), kind: "ТО-1", engineHours: String(machine.engineHours),
        description: "", cost: "", restore: machine.status !== "ready" && machine.status !== "decommissioned",
    });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);

    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setValues((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const found = validateMaintenance(values, machine);
        setErrors(found);
        if (hasErrors(found)) return;
        try {
            await onSubmit({
                record: {
                    machineId: machine.id, date: values.date, kind: values.kind,
                    engineHours: Number(values.engineHours), description: values.description.trim(), cost: Number(values.cost),
                },
                restore: values.restore,
            });
            setValues((prev) => ({ ...prev, description: "", cost: "" }));
        } catch (error) {
            setServerError(error.message);
        }
    }

    const field = (name) => ({
        id: `mt-${name}`, name, value: values[name], onChange: handleChange, className: inputClass(Boolean(errors[name])),
    });

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {serverError && <Alert>{serverError}</Alert>}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <FormField label="Дата" htmlFor="mt-date" error={errors.date}>
                    <input {...field("date")} type="date" />
                </FormField>
                <FormField label="Вид работ" htmlFor="mt-kind" error={errors.kind}>
                    <select {...field("kind")}>
                        {MAINTENANCE_KINDS.map((k) => <option key={k}>{k}</option>)}
                    </select>
                </FormField>
                <FormField label="Наработка, м/ч" htmlFor="mt-engineHours" error={errors.engineHours}>
                    <input {...field("engineHours")} type="number" />
                </FormField>
                <FormField label="Стоимость, руб." htmlFor="mt-cost" error={errors.cost}>
                    <input {...field("cost")} type="number" placeholder="0" />
                </FormField>
            </div>
            <FormField label="Выполненные работы" htmlFor="mt-description" error={errors.description}>
                <input {...field("description")} placeholder="Замена масла и фильтров" />
            </FormField>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex items-center gap-2 text-sm text-stone-700">
                    <input type="checkbox" name="restore" checked={values.restore} onChange={handleChange} className="h-4 w-4 accent-emerald-700" />
                    После работ техника исправна
                </label>
                <button type="submit" className={btnPrimary}>
                    <Plus className="h-4 w-4" /> Добавить запись
                </button>
            </div>
        </form>
    );
}

export default MaintenanceForm;
