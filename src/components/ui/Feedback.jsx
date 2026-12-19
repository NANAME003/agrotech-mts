import { AlertTriangle, CheckCircle2, Inbox, Loader2 } from "lucide-react";

// Индикатор загрузки данных с сервера
export function Loading({ text = "Загрузка данных…" }) {
    return (
        <div className="flex items-center justify-center gap-2 py-16 text-stone-500" role="status">
            <Loader2 className="h-5 w-5 animate-spin" />
            {text}
        </div>
    );
}

// Сообщение об ошибке или успехе. type: "error" | "success"
export function Alert({ type = "error", children, onRetry }) {
    const isError = type === "error";
    const Icon = isError ? AlertTriangle : CheckCircle2;
    return (
        <div
            role="alert"
            className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${
                isError ? "border-red-200 bg-red-50 text-red-800" : "border-emerald-200 bg-emerald-50 text-emerald-800"
            }`}
        >
            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
            <div className="flex-1">{children}</div>
            {onRetry && (
                <button type="button" onClick={onRetry} className="font-medium underline underline-offset-2">
                    Повторить
                </button>
            )}
        </div>
    );
}

// Заглушка «ничего не найдено»
export function EmptyState({ title = "Ничего не найдено", hint }) {
    return (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-stone-300 bg-white py-12 text-center">
            <Inbox className="h-8 w-8 text-stone-400" />
            <p className="font-medium text-stone-700">{title}</p>
            {hint && <p className="text-sm text-stone-500">{hint}</p>}
        </div>
    );
}
