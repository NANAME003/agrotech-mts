// Проверка (валидация) данных форм.
// Каждая функция validate* получает значения формы и возвращает объект ошибок
// вида { имяПоля: "текст ошибки" }. Пустой объект — ошибок нет.

import { MACHINE_STATUSES, MACHINE_TYPES, POSITIONS, SHIFT_HOURS, TASK_STATUSES, WORK_TYPES } from "../data/dictionaries.js";
import { daysInclusive, formatDate, isValidISO, rangesOverlap } from "./date.js";

const MIN_YEAR = 1970;
const MAX_POWER = 1000;
const MAX_HOURS_PER_DAY = SHIFT_HOURS + 4; // смена + допустимая переработка
const INV_NUMBER_PATTERN = /^МТС-\d{3}$/;
const PHONE_PATTERN = /^\+373 \d{3} \d{5}$/;
const NAME_PATTERN = /^[А-ЯЁA-Z][а-яёa-z-]+( [А-ЯЁA-Z][а-яёa-z-]+){1,2}$/;

// Задания в этих статусах занимают технику и исполнителя
const ACTIVE_TASK_STATUSES = ["planned", "in_progress"];

export function hasErrors(errors) {
    return Object.keys(errors).length > 0;
}

function isInteger(value) {
    return value !== "" && Number.isInteger(Number(value));
}

function isBlank(value) {
    return value === undefined || value === null || String(value).trim() === "";
}

// ---------- Техника ----------

export function validateMachine(values, machines = []) {
    const errors = {};
    const currentYear = new Date().getFullYear();

    if (!INV_NUMBER_PATTERN.test(values.invNumber?.trim() ?? "")) {
        errors.invNumber = "Формат: МТС-001";
    } else if (machines.some((m) => m.invNumber === values.invNumber.trim() && m.id !== values.id)) {
        errors.invNumber = "Такой инвентарный номер уже есть";
    }

    if (isBlank(values.name) || values.name.trim().length < 2) {
        errors.name = "Укажите модель (от 2 символов)";
    }
    if (!MACHINE_TYPES[values.type]) errors.type = "Выберите вид техники";
    if (isBlank(values.brand)) errors.brand = "Укажите производителя";

    if (!isInteger(values.year) || values.year < MIN_YEAR || values.year > currentYear) {
        errors.year = `Год от ${MIN_YEAR} до ${currentYear}`;
    }
    if (!isInteger(values.power) || values.power < 0 || values.power > MAX_POWER) {
        errors.power = `Целое число от 0 до ${MAX_POWER} (0 — прицепная техника)`;
    }
    if (!MACHINE_STATUSES[values.status]) errors.status = "Выберите состояние";

    if (!isInteger(values.engineHours) || values.engineHours < 0) {
        errors.engineHours = "Наработка — целое число не меньше 0";
    }
    if (!isInteger(values.serviceInterval) || values.serviceInterval < 50 || values.serviceInterval > 1000) {
        errors.serviceInterval = "Интервал ТО от 50 до 1000 моточасов";
    }
    if (!isInteger(values.lastServiceHours) || values.lastServiceHours < 0) {
        errors.lastServiceHours = "Целое число не меньше 0";
    } else if (Number(values.lastServiceHours) > Number(values.engineHours)) {
        errors.lastServiceHours = "Не может быть больше текущей наработки";
    }
    if (isBlank(values.location)) errors.location = "Укажите место стоянки";

    return errors;
}

// Приводит значения формы к типам, которые хранятся в базе
export function toMachinePayload(values) {
    return {
        invNumber: values.invNumber.trim(),
        name: values.name.trim(),
        type: values.type,
        brand: values.brand.trim(),
        year: Number(values.year),
        power: Number(values.power),
        status: values.status,
        engineHours: Number(values.engineHours),
        serviceInterval: Number(values.serviceInterval),
        lastServiceHours: Number(values.lastServiceHours),
        location: values.location.trim(),
    };
}

// ---------- Исполнители ----------

export function validateOperator(values, operators = []) {
    const errors = {};

    if (!NAME_PATTERN.test(values.fullName?.trim() ?? "")) {
        errors.fullName = "Фамилия Имя Отчество с заглавных букв";
    }
    if (!POSITIONS.includes(values.position)) errors.position = "Выберите должность";

    if (!PHONE_PATTERN.test(values.phone?.trim() ?? "")) {
        errors.phone = "Формат: +373 777 12345";
    } else if (operators.some((o) => o.phone === values.phone.trim() && o.id !== values.id)) {
        errors.phone = "Этот телефон уже указан у другого исполнителя";
    }
    if (isBlank(values.category)) errors.category = "Укажите категории удостоверения";

    return errors;
}

export function toOperatorPayload(values) {
    return {
        fullName: values.fullName.trim().replace(/\s+/g, " "),
        position: values.position,
        phone: values.phone.trim(),
        category: values.category.trim(),
        active: Boolean(values.active),
    };
}

// ---------- Производственные задания ----------

// Ищет пересечение задания с другими активными заданиями по полю key (machineId / operatorId)
export function findConflict(task, tasks, key) {
    if (!ACTIVE_TASK_STATUSES.includes(task.status)) return null;
    return tasks.find((other) =>
        other.id !== task.id &&
        ACTIVE_TASK_STATUSES.includes(other.status) &&
        other[key] === task[key] &&
        rangesOverlap(task.startDate, task.endDate, other.startDate, other.endDate)
    ) ?? null;
}

function conflictText(other) {
    return `«${other.title}» (${formatDate(other.startDate)}–${formatDate(other.endDate)})`;
}

function validateTaskFields(values) {
    const errors = {};

    if (isBlank(values.title) || values.title.trim().length < 5) {
        errors.title = "Название задания от 5 символов";
    }
    if (!WORK_TYPES[values.workType]) errors.workType = "Выберите вид работ";
    if (!TASK_STATUSES[values.status]) errors.status = "Выберите статус";
    if (isBlank(values.machineId)) errors.machineId = "Выберите технику";
    if (isBlank(values.operatorId)) errors.operatorId = "Выберите исполнителя";

    if (!isValidISO(values.startDate)) errors.startDate = "Укажите дату начала";
    if (!isValidISO(values.endDate)) {
        errors.endDate = "Укажите дату окончания";
    } else if (!errors.startDate && values.endDate < values.startDate) {
        errors.endDate = "Окончание не может быть раньше начала";
    }

    if (!isInteger(values.plannedHours) || values.plannedHours <= 0) {
        errors.plannedHours = "Плановые часы — целое число больше 0";
    } else if (!errors.startDate && !errors.endDate) {
        const maxHours = daysInclusive(values.startDate, values.endDate) * MAX_HOURS_PER_DAY;
        if (values.plannedHours > maxHours) {
            errors.plannedHours = `Не больше ${maxHours} ч за выбранный период (${MAX_HOURS_PER_DAY} ч в день)`;
        }
    }
    return errors;
}

// context: { tasks, machines, operators } — нужны для проверки занятости и состояния
export function validateTask(values, { tasks = [], machines = [], operators = [] } = {}) {
    const errors = validateTaskFields(values);
    if (hasErrors(errors)) return errors;

    const task = toTaskPayload(values);
    task.id = values.id;
    const isActive = ACTIVE_TASK_STATUSES.includes(task.status);

    const machine = machines.find((m) => m.id === task.machineId);
    if (!machine) {
        errors.machineId = "Техника не найдена";
    } else if (isActive && machine.status === "decommissioned") {
        errors.machineId = "Техника списана, назначать её нельзя";
    } else if (isActive && machine.status !== "ready" && task.workType !== "service") {
        errors.machineId = `Техника ${MACHINE_STATUSES[machine.status].lower}: доступна только работа «ТО и ремонт»`;
    }

    const operator = operators.find((o) => o.id === task.operatorId);
    if (!operator) {
        errors.operatorId = "Исполнитель не найден";
    } else if (isActive && !operator.active) {
        errors.operatorId = "Исполнитель не работает (неактивен)";
    }

    const machineConflict = findConflict(task, tasks, "machineId");
    if (machineConflict && !errors.machineId) {
        errors.machineId = `Техника занята: ${conflictText(machineConflict)}`;
    }
    const operatorConflict = findConflict(task, tasks, "operatorId");
    if (operatorConflict && !errors.operatorId) {
        errors.operatorId = `Исполнитель занят: ${conflictText(operatorConflict)}`;
    }
    return errors;
}

export function toTaskPayload(values) {
    return {
        title: values.title.trim(),
        workType: values.workType,
        machineId: Number(values.machineId),
        operatorId: Number(values.operatorId),
        fieldId: isBlank(values.fieldId) ? null : Number(values.fieldId),
        startDate: values.startDate,
        endDate: values.endDate,
        plannedHours: Number(values.plannedHours),
        status: values.status,
        note: (values.note ?? "").trim(),
    };
}

// ---------- Журнал ТО ----------

export function validateMaintenance(values, machine) {
    const errors = {};
    if (!isValidISO(values.date)) errors.date = "Укажите дату";
    if (isBlank(values.kind)) errors.kind = "Выберите вид работ";
    if (!isInteger(values.engineHours) || values.engineHours < 0) {
        errors.engineHours = "Целое число не меньше 0";
    } else if (machine && Number(values.engineHours) < machine.lastServiceHours) {
        errors.engineHours = `Не меньше наработки на прошлом ТО (${machine.lastServiceHours} м/ч)`;
    }
    if (isBlank(values.description) || values.description.trim().length < 5) {
        errors.description = "Опишите выполненные работы (от 5 символов)";
    }
    if (values.cost === "" || Number(values.cost) < 0 || Number.isNaN(Number(values.cost))) {
        errors.cost = "Стоимость — число не меньше 0";
    }
    return errors;
}
