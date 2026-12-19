import { useState } from "react";
import { Save } from "lucide-react";
import { POSITIONS } from "../../data/dictionaries.js";
import { hasErrors, toOperatorPayload, validateOperator } from "../../utils/validation.js";
import { Alert } from "../ui/Feedback.jsx";
import FormField from "../ui/FormField.jsx";
import { btnPrimary, btnSecondary, inputClass } from "../ui/styles.js";

const EMPTY = { fullName: "", position: POSITIONS[0], phone: "+373 ", category: "", active: true };

// Форма исполнителя (механизатора, водителя). Работает в режиме добавления и редактирования
function OperatorForm({ initial = {}, operators, onSubmit, onCancel }) {
    const [values, setValues] = useState({ ...EMPTY, ...initial });
    const [errors, setErrors] = useState({});
    const [serverError, setServerError] = useState(null);

    function handleChange(e) {
        const { name, value, type, checked } = e.target;
        setValues((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
        if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        const found = validateOperator(values, operators);
        setErrors(found);
        if (hasErrors(found)) return;
        try {
            await onSubmit(toOperatorPayload(values));
        } catch (error) {
            setServerError(error.message);
        }
    }

    const field = (name) => ({
        id: `op-${name}`, name, value: values[name], onChange: handleChange, className: inputClass(Boolean(errors[name])),
    });

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
            <h2 className="font-medium text-stone-900">{initial.id ? "Изменение исполнителя" : "Новый исполнитель"}</h2>
            {serverError && <Alert>{serverError}</Alert>}
            <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="ФИО" htmlFor="op-fullName" error={errors.fullName} className="sm:col-span-2">
                    <input {...field("fullName")} placeholder="Иванов Иван Иванович" />
                </FormField>
                <FormField label="Должность" htmlFor="op-position" error={errors.position}>
                    <select {...field("position")}>
                        {POSITIONS.map((p) => <option key={p}>{p}</option>)}
                    </select>
                </FormField>
                <FormField label="Телефон" htmlFor="op-phone" error={errors.phone} hint="+373 777 12345">
                    <input {...field("phone")} type="tel" />
                </FormField>
                <FormField label="Категории удостоверения" htmlFor="op-category" error={errors.category}>
                    <input {...field("category")} placeholder="B, C, D, E" />
                </FormField>
                <label className="flex items-center gap-2 self-end pb-2 text-sm text-stone-700">
                    <input type="checkbox" name="active" checked={values.active} onChange={handleChange} className="h-4 w-4 accent-emerald-700" />
                    Работает (можно назначать задания)
                </label>
            </div>
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className={btnSecondary}>Отмена</button>
                <button type="submit" className={btnPrimary}><Save className="h-4 w-4" /> Сохранить</button>
            </div>
        </form>
    );
}

export default OperatorForm;
