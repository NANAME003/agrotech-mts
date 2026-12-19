import { useState } from "react";
import { Loader2, Save } from "lucide-react";
import { MACHINE_STATUSES, MACHINE_TYPES, TASK_STATUSES, WORK_TYPES, toOptions } from "../../data/dictionaries.js";
import { todayISO } from "../../utils/date.js";
import { findConflict, hasErrors, toTaskPayload, validateTask } from "../../utils/validation.js";
import { Alert } from "../ui/Feedback.jsx";
import FormField from "../ui/FormField.jsx";
import { btnPrimary, btnSecondary, inputClass } from "../ui/styles.js";

const EMPTY = {
    title: "", workType: "plowing", machineId: "", operatorId: "", fieldId: "",
    startDate: todayISO(), endDate: todayISO(), plannedHours: "8", status: "planned", note: "",
};

// Пометка в выпадающем списке: свободна ли техника/исполнитель на выбранные даты
function busyLabel(values, tasks, key, id) {
    if (!values.startDate || !values.endDate || values.endDate < values.startDate) return "";
    const probe = { id: values.id, status: "planned", startDate: values.startDate, endDate: values.endDate, [key]: id };
    return findConflict(probe, tasks, key) ? " — занят(а)" : "";
}

// Форма производственного задания (распределение техники и исполнителя на работы).
// context: { tasks, machines, operators, fields }
function TaskForm({ initial = {}, context, onSubmit, onCancel }) {
    const toFormValues = (task) => ({
        ...EMPTY, ...task,
        machineId: task.machineId ? String(task.machineId) : "",
        operatorId: task.operatorId ? String(task.operatorId) : "",
        fieldId: task.fieldId ? String(task.fieldId) : "",
        plannedHours: task.plannedHours !== undefined ? String(task.plannedHours) : EMPTY.plannedHours,
    });
    const [values, setValues] = useState(() => toFormValues(initial));
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [serverError, setServerError] = useState(null);
    const isEdit = Boolean(initial.id);

    function handleChange(e) {
        const { name, value } = e.target;
        setValues((prev) => {
            const next = { ...prev, [name]: value };
            // если дата начала стала позже окончания — подтягиваем окончание
            if (name === "startDate" && next.endDate < value) next.endDate = value;
            return next;
        });
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const found = validateTask(values, context);
        setErrors(found);
        if (hasErrors(found)) return;

        setSaving(true);
        setServerError(null);
        try {
            await onSubmit(toTaskPayload(values));
        } catch (error) {
            setServerError(error.message);
            setSaving(false);
        }
    }

    const field = (name) => ({
        id: name, name, value: values[name], onChange: handleChange,
        className: inputClass(Boolean(errors[name])), "aria-invalid": Boolean(errors[name]),
    });
    const errorCount = Object.values(errors).filter(Boolean).length;
    const machines = [...context.machines].sort((a, b) => a.invNumber.localeCompare(b.invNumber));

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-6 rounded-2xl border border-stone-200 bg-white p-5 md:p-6">
            {errorCount > 0 && <Alert>Проверьте форму: ошибок — {errorCount}</Alert>}
            {serverError && <Alert>{serverError}</Alert>}

            <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Название задания" htmlFor="title" error={errors.title} className="md:col-span-2">
                    <input {...field("title")} placeholder="Вспашка зяби, поле «Северное»" />
                </FormField>
                <FormField label="Вид работ" htmlFor="workType" error={errors.workType}>
                    <select {...field("workType")}>
                        {toOptions(WORK_TYPES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </FormField>
                <FormField label="Место работ" htmlFor="fieldId" error={errors.fieldId}>
                    <select {...field("fieldId")}>
                        <option value="">Территория МТС (без поля)</option>
                        {context.fields.map((f) => <option key={f.id} value={f.id}>{f.name}{f.area ? `, ${f.area} га` : ""}</option>)}
                    </select>
                </FormField>
                <FormField label="Дата начала" htmlFor="startDate" error={errors.startDate}>
                    <input {...field("startDate")} type="date" />
                </FormField>
                <FormField label="Дата окончания" htmlFor="endDate" error={errors.endDate}>
                    <input {...field("endDate")} type="date" min={values.startDate} />
                </FormField>
                <FormField label="Техника" htmlFor="machineId" error={errors.machineId} hint="Рядом с занятой на эти даты техникой — пометка «занят(а)»">
                    <select {...field("machineId")}>
                        <option value="">— выберите технику —</option>
                        {machines.map((m) => (
                            <option key={m.id} value={m.id} disabled={m.status === "decommissioned"}>
                                {m.invNumber} · {m.name} ({MACHINE_TYPES[m.type]}
                                {m.status !== "ready" ? `, ${MACHINE_STATUSES[m.status].lower}` : ""})
                                {busyLabel(values, context.tasks, "machineId", m.id)}
                            </option>
                        ))}
                    </select>
                </FormField>
                <FormField label="Исполнитель" htmlFor="operatorId" error={errors.operatorId}>
                    <select {...field("operatorId")}>
                        <option value="">— выберите исполнителя —</option>
                        {context.operators.map((o) => (
                            <option key={o.id} value={o.id} disabled={!o.active}>
                                {o.fullName} ({o.position}{o.active ? "" : ", неактивен"})
                                {busyLabel(values, context.tasks, "operatorId", o.id)}
                            </option>
                        ))}
                    </select>
                </FormField>
                <FormField label="Плановые часы" htmlFor="plannedHours" error={errors.plannedHours}>
                    <input {...field("plannedHours")} type="number" inputMode="numeric" min="1" />
                </FormField>
                <FormField label="Статус" htmlFor="status" error={errors.status}>
                    <select {...field("status")}>
                        {toOptions(TASK_STATUSES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                </FormField>
                <FormField label="Примечание" htmlFor="note" className="md:col-span-2">
                    <textarea {...field("note")} rows={2} placeholder="Необязательно" />
                </FormField>
            </div>

            <div className="flex flex-wrap justify-end gap-2 border-t border-stone-100 pt-4">
                <button type="button" onClick={onCancel} className={btnSecondary}>Отмена</button>
                <button type="submit" disabled={saving} className={btnPrimary}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isEdit ? "Сохранить изменения" : "Создать задание"}
                </button>
            </div>
        </form>
    );
}

export default TaskForm;
