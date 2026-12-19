// Общие наборы классов Tailwind для полей формы и кнопок.
// Вынесены из FormField.jsx: файл компонента должен экспортировать только компоненты
// (иначе перестаёт работать быстрое обновление страницы — Fast Refresh).

// Классы для input/select/textarea: красная рамка, если есть ошибка
export function inputClass(hasError) {
    return `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition-[border-color,box-shadow] focus:ring-4 ${
        hasError
            ? "border-red-400 focus:border-red-500 focus:ring-red-100"
            : "border-stone-300 focus:border-emerald-600 focus:ring-emerald-100"
    }`;
}

export const btnPrimary =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnSecondary =
    "inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 active:scale-[0.98]";
