import { BarChart3, CalendarRange, ClipboardList, LayoutDashboard, Tractor, Users } from "lucide-react";

// Пункты главного меню сайта
export const mainMenu = [
    { path: "/", label: "Обзор", icon: LayoutDashboard },
    { path: "/machines", label: "Реестр техники", icon: Tractor },
    { path: "/schedule", label: "График использования", icon: CalendarRange },
];

// Пункты бокового меню административной панели
export const adminMenu = [
    { path: "/admin", label: "Статистика", icon: BarChart3 },
    { path: "/admin/machines", label: "Техника", icon: Tractor },
    { path: "/admin/tasks", label: "Производственные задания", icon: ClipboardList },
    { path: "/admin/operators", label: "Исполнители", icon: Users },
];
