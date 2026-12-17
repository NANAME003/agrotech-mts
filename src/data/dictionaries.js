// Справочники приложения: виды техники, статусы, виды работ.
// В базе (db.json) хранится короткий код (например "tractor"),
// а на экран выводится подпись из справочника.

export const MACHINE_TYPES = {
    tractor: "Трактор",
    combine: "Комбайн",
    seeder: "Сеялка",
    sprayer: "Опрыскиватель",
    cultivator: "Культиватор",
    plough: "Плуг",
    truck: "Грузовой автомобиль",
};

// Эксплуатационное состояние техники. color — классы Tailwind для плашки, bar — цвет полосы диаграммы.
// Классы пишутся целиком: Tailwind находит их в коде и добавляет в CSS только такие.
export const MACHINE_STATUSES = {
    ready: { label: "Исправна", lower: "исправна", color: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
    maintenance: { label: "На ТО", lower: "на ТО", color: "bg-amber-100 text-amber-800", bar: "bg-amber-500" },
    repair: { label: "В ремонте", lower: "в ремонте", color: "bg-red-100 text-red-800", bar: "bg-red-500" },
    decommissioned: { label: "Списана", lower: "списана", color: "bg-gray-200 text-gray-600", bar: "bg-gray-400" },
};

// Статусы производственного задания
export const TASK_STATUSES = {
    planned: { label: "Запланировано", color: "bg-sky-100 text-sky-800", bar: "bg-sky-500" },
    in_progress: { label: "В работе", color: "bg-amber-100 text-amber-800", bar: "bg-amber-500" },
    done: { label: "Выполнено", color: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
    cancelled: { label: "Отменено", color: "bg-gray-200 text-gray-600", bar: "bg-gray-400" },
};

// Виды работ. color — цвет полосы задания в графике использования.
export const WORK_TYPES = {
    plowing: { label: "Вспашка", color: "bg-amber-600" },
    cultivation: { label: "Культивация", color: "bg-orange-500" },
    sowing: { label: "Посев", color: "bg-lime-600" },
    spraying: { label: "Опрыскивание", color: "bg-cyan-600" },
    harvesting: { label: "Уборка урожая", color: "bg-yellow-500" },
    transport: { label: "Транспортировка", color: "bg-indigo-500" },
    snow: { label: "Снегозадержание / расчистка", color: "bg-slate-500" },
    service: { label: "ТО и ремонт", color: "bg-red-500" },
};

export const POSITIONS = [
    "Тракторист-машинист",
    "Комбайнёр",
    "Водитель",
    "Механизатор-наладчик",
];

export const MAINTENANCE_KINDS = ["ТО-1", "ТО-2", "Сезонное ТО", "Ремонт"];

// Сколько моточасов до ТО считается «скоро» (для предупреждений)
export const SERVICE_WARNING_HOURS = 30;

// Рабочих часов в смене: используется при расчёте загрузки техники
export const SHIFT_HOURS = 8;

// Превращает справочник-объект в список для <select>
export function toOptions(dictionary) {
    return Object.entries(dictionary).map(([value, item]) => ({
        value,
        label: typeof item === "string" ? item : item.label,
    }));
}
