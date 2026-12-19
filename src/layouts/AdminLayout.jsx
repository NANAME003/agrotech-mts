import { Link, NavLink, Outlet } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { adminMenu } from "../data/menu.js";

// Шаблон административной панели: шапка, боковое меню (на телефоне — вкладки) и содержимое раздела
function AdminLayout() {
    const linkClass = ({ isActive }) =>
        `flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm transition-colors ${
            isActive ? "bg-emerald-50 font-medium text-emerald-800" : "text-stone-500 hover:bg-stone-50 hover:text-stone-900"
        }`;

    return (
        <div className="flex min-h-screen flex-col bg-white">
            <header className="flex h-16 items-center gap-3 border-b border-stone-200 px-4 md:px-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-900 text-white">
                    <ShieldCheck className="h-5 w-5" />
                </span>
                <div className="leading-tight">
                    <p className="font-semibold text-stone-900">Панель управления</p>
                    <p className="text-xs text-stone-500">АгроПарк МТС · администратор</p>
                </div>
                <Link to="/" className="ml-auto inline-flex items-center gap-1.5 text-sm text-stone-600 hover:text-stone-900">
                    <ArrowLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">На сайт</span>
                </Link>
            </header>

            {/* Меню для телефона: прокручиваемые вкладки под шапкой */}
            <nav className="flex gap-1 overflow-x-auto border-b border-stone-200 px-4 py-2 md:hidden">
                {adminMenu.map((item) => (
                    <NavLink key={item.path} to={item.path} end={item.path === "/admin"} className={linkClass}>
                        {item.label}
                    </NavLink>
                ))}
            </nav>

            <div className="flex flex-1">
                <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 p-3 md:flex">
                    <nav className="space-y-1">
                        {adminMenu.map((item) => (
                            <NavLink key={item.path} to={item.path} end={item.path === "/admin"} className={linkClass}>
                                <item.icon className="h-4 w-4" />
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                    <p className="mt-auto px-3 pb-2 text-xs leading-5 text-stone-400">
                        Управление техникой, заданиями и исполнителями
                    </p>
                </aside>
                <main className="min-w-0 flex-1 bg-stone-100 p-4 md:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
