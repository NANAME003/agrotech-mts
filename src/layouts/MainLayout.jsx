import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { Menu, Settings, Tractor, X } from "lucide-react";
import { mainMenu } from "../data/menu.js";

// Общий шаблон пользовательской части: шапка с меню, содержимое страницы (Outlet) и подвал
function MainLayout() {
    const [menuOpen, setMenuOpen] = useState(false); // открыто ли меню на телефоне

    const linkClass = ({ isActive }) =>
        `flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
            isActive ? "bg-emerald-50 font-medium text-emerald-800" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
        }`;

    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95 backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
                    <Link to="/" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white">
                            <Tractor className="h-5 w-5" />
                        </span>
                        <span className="leading-tight">
                            <span className="block font-semibold text-stone-900">АгроПарк МТС</span>
                            <span className="block text-xs text-stone-500">ОАО «Машинно-технологическая станция»</span>
                        </span>
                    </Link>

                    <nav className="ml-6 hidden gap-1 md:flex">
                        {mainMenu.map((item) => (
                            <NavLink key={item.path} to={item.path} end={item.path === "/"} className={linkClass}>
                                <item.icon className="h-4 w-4" />
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>

                    <Link
                        to="/admin"
                        className="ml-auto hidden items-center gap-2 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 md:inline-flex"
                    >
                        <Settings className="h-4 w-4" />
                        Админ-панель
                    </Link>

                    <button
                        type="button"
                        className="ml-auto rounded-lg p-2 text-stone-700 hover:bg-stone-100 md:hidden"
                        aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                    >
                        {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                    </button>
                </div>

                {/* Выпадающее меню для телефона */}
                {menuOpen && (
                    <nav className="space-y-1 border-t border-stone-200 px-4 py-3 md:hidden">
                        {[...mainMenu, { path: "/admin", label: "Админ-панель", icon: Settings }].map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                className={linkClass}
                                onClick={() => setMenuOpen(false)}
                            >
                                <item.icon className="h-4 w-4" />
                                {item.label}
                            </NavLink>
                        ))}
                    </nav>
                )}
            </header>

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:py-8">
                <Outlet />
            </main>

            <footer className="border-t border-stone-200 bg-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 text-xs text-stone-500 sm:flex-row sm:justify-between">
                    <span>© 2026 ОАО «Машинно-технологическая станция». Учёт и планирование сельхозтехники.</span>
                    <span>Производственная практика ПП.01 · группа 315</span>
                </div>
            </footer>
        </div>
    );
}

export default MainLayout;
