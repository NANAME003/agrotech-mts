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

// Эксплуатационное состояние техники. dot — цвет точки статуса и доли на диаграмме.
// Классы пишутся целиком: Tailwind находит их в коде и добавляет в CSS только такие.
export const MACHINE_STATUSES = {
    ready: { label: "Исправна", lower: "исправна", dot: "bg-emerald-600" },
    maintenance: { label: "На ТО", lower: "на ТО", dot: "bg-amber-500" },
    repair: { label: "В ремонте", lower: "в ремонте", dot: "bg-red-600" },
    decommissioned: { label: "Списана", lower: "списана", dot: "bg-stone-400" },
};

// Статусы производственного задания: светло-синий — ждёт, синий — идёт, зелёный — выполнено
export const TASK_STATUSES = {
    planned: { label: "Запланировано", dot: "bg-sky-300" },
    in_progress: { label: "В работе", dot: "bg-sky-600" },
    done: { label: "Выполнено", dot: "bg-emerald-600" },
    cancelled: { label: "Отменено", dot: "bg-stone-300" },
};

// Виды работ. color — цвет полосы задания в графике использования, ink — цвет текста на полосе.
// Палитра от поля: пашня, озимь, солома, вода; транспорт и ТО — отдельными цветами.
export const WORK_TYPES = {
    plowing: { label: "Вспашка", color: "bg-amber-800", ink: "text-white" },
    cultivation: { label: "Культивация", color: "bg-orange-500", ink: "text-white" },
    sowing: { label: "Посев", color: "bg-lime-700", ink: "text-white" },
    spraying: { label: "Опрыскивание", color: "bg-cyan-700", ink: "text-white" },
    harvesting: { label: "Уборка урожая", color: "bg-yellow-400", ink: "text-stone-900" },
    transport: { label: "Транспортировка", color: "bg-indigo-500", ink: "text-white" },
    snow: { label: "Снегозадержание / расчистка", color: "bg-slate-500", ink: "text-white" },
    service: { label: "ТО и ремонт", color: "bg-red-600", ink: "text-white" },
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
