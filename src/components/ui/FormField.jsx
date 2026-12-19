// Обёртка поля формы: подпись, само поле (children) и текст ошибки под ним
function FormField({ label, htmlFor, error, hint, children, className = "" }) {
    return (
        <div className={className}>
            <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-stone-700">
                {label}
            </label>
            {children}
            {error ? (
                <p className="mt-1 text-xs text-red-600" role="alert">{error}</p>
            ) : (
                hint && <p className="mt-1 text-xs text-stone-500">{hint}</p>
            )}
        </div>
    );
}

export default FormField;
