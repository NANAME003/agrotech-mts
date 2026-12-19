import { Link } from "react-router-dom";
import { MapPinOff } from "lucide-react";

// Страница для неизвестного адреса (маршрут "*")
function NotFoundPage() {
    return (
        <div className="flex flex-col items-center gap-3 py-20 text-center">
            <MapPinOff className="h-12 w-12 text-stone-400" />
            <h1 className="text-2xl font-medium text-stone-900">Страница не найдена</h1>
            <p className="text-stone-500">Проверьте адрес или вернитесь на главную страницу.</p>
            <Link to="/" className="mt-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800">
                На главную
            </Link>
        </div>
    );
}

export default NotFoundPage;
