import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { MACHINE_STATUSES, MACHINE_TYPES, toOptions } from "../../data/dictionaries.js";
import { hasErrors, toMachinePayload, validateMachine } from "../../utils/validation.js";
import { Alert } from "../ui/Feedback.jsx";
import FormField from "../ui/FormField.jsx";
import { btnPrimary, btnSecondary, inputClass } from "../ui/styles.js";

const EMPTY = {
    invNumber: "", name: "", type: "tractor", brand: "", year: "", power: "0",
    status: "ready", engineHours: "0", serviceInterval: "250", lastServiceHours: "0", location: "",
};

// Форма техники: одна на добавление и редактирование.
// Если в initial есть id — это режим редактирования.
function MachineForm({ initial = {}, machines, onSubmit, onCancel }) {
    const [values, setValues] = useState({ ...EMPTY, ...initial });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState(null);
    const isEdit = Boolean(initial.id);

    function handleChange(e) {
        const { name, value } = e.target;
        setValues((prev) => ({ ...prev, [name]: value }));
        // ошибку поля убираем, как только пользователь начал её исправлять
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const found = validateMachine(values, machines);
        setErrors(found);
        if (hasErrors(found)) return;

        setSaving(true);
        setServerError(null);
        try {
            await onSubmit(toMachinePayload(values));
        } catch (error) {
            setServerError(error.message);
            setSaving(false);
        }
    }

    // Вспомогательная функция: общие свойства для поля по имени
    const field = (name) => ({
        id: name, name, value: values[name], onChange: handleChange,
        className: inputClass(Boolean(errors[name])), "aria-invalid": Boolean(errors[name]),
    });
    const errorCount = Object.values(errors).filter(Boolean).length;

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 md:p-6">
            {errorCount > 0 && <Alert>Проверьте форму: ошибок — {errorCount}</Alert>}
            {serverError && <Alert>{serverError}</Alert>}

            <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <legend className="mb-3 text-sm font-medium text-stone-900">Основные сведения</legend>
                <FormField label="Инвентарный номер" htmlFor="invNumber" error={errors.invNumber} hint="Например, МТС-015">
                    <input {...field("invNumber")} placeholder="МТС-015" />
                </FormField>
                <FormField label="Модель" htmlFor="name" error={errors.name}>
                    <input {...field("name")} placeholder="Беларус 1221.2" />
                </FormField>
                <FormField label="Вид техники" htmlFor="type" error={errors.type}>
                    <select {...field("type")}>
                        {toOptions(MACHINE_TYPES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </FormField>
                <FormField label="Производитель" htmlFor="brand" error={errors.brand}>
                    <input {...field("brand")} placeholder="МТЗ" />
                </FormField>
                <FormField label="Год выпуска" htmlFor="year" error={errors.year}>
                    <input {...field("year")} type="number" inputMode="numeric" placeholder="2020" />
                </FormField>
                <FormField label="Мощность, л.с." htmlFor="power" error={errors.power} hint="0 — прицепная техника">
                    <input {...field("power")} type="number" inputMode="numeric" />
                </FormField>
            </fieldset>

            <fieldset className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <legend className="mb-3 text-sm font-medium text-stone-900">Эксплуатационное состояние</legend>
                <FormField label="Состояние" htmlFor="status" error={errors.status}>
                    <select {...field("status")}>
                        {toOptions(MACHINE_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </FormField>
                <FormField label="Наработка, моточасов" htmlFor="engineHours" error={errors.engineHours}>
                    <input {...field("engineHours")} type="number" inputMode="numeric" />
                </FormField>
                <FormField label="Место стоянки" htmlFor="location" error={errors.location}>
                    <input {...field("location")} placeholder="Машинный двор №1" />
                </FormField>
                <FormField label="Интервал ТО, м/ч" htmlFor="serviceInterval" error={errors.serviceInterval}>
                    <input {...field("serviceInterval")} type="number" inputMode="numeric" />
                </FormField>
                <FormField label="Наработка на последнем ТО" htmlFor="lastServiceHours" error={errors.lastServiceHours}>
                    <input {...field("lastServiceHours")} type="number" inputMode="numeric" />
                </FormField>
            </fieldset>

            <div className="flex flex-wrap justify-end gap-2 border-t border-stone-100 pt-4">
                <button type="button" onClick={onCancel} className={btnSecondary}>Отмена</button>
                <button type="submit" disabled={saving} className={btnPrimary}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isEdit ? "Сохранить изменения" : "Добавить технику"}
                </button>
            </div>
        </form>
    );
}

export default MachineForm;
