import { findConflict, hasErrors, toTaskPayload, validateMachine, validateMaintenance, validateOperator, validateTask } from "../utils/validation.js";

const machines = [
    { id: 1, invNumber: "МТС-001", name: "Беларус 1221", status: "ready", lastServiceHours: 4000 },
    { id: 2, invNumber: "МТС-002", name: "К-744", status: "repair", lastServiceHours: 5000 },
    { id: 3, invNumber: "МТС-003", name: "ПЛН-5-35", status: "decommissioned", lastServiceHours: 0 },
];
const operators = [
    { id: 1, fullName: "Петров Иван Николаевич", phone: "+373 777 21458", active: true },
    { id: 2, fullName: "Шевчук Павел Романович", phone: "+373 777 82316", active: false },
];
const tasks = [
    { id: 10, title: "Вспашка", machineId: 1, operatorId: 1, startDate: "2026-12-14", endDate: "2026-12-18", status: "in_progress" },
    { id: 11, title: "Старое задание", machineId: 1, operatorId: 1, startDate: "2026-12-01", endDate: "2026-12-03", status: "done" },
];
const context = { tasks, machines, operators };

const validTask = {
    title: "Культивация поля", workType: "cultivation", machineId: "1", operatorId: "1", fieldId: "",
    startDate: "2026-12-21", endDate: "2026-12-22", plannedHours: "12", status: "planned", note: "",
};

const validMachine = {
    invNumber: "МТС-015", name: "Беларус 3522", type: "tractor", brand: "МТЗ", year: "2022", power: "350",
    status: "ready", engineHours: "100", serviceInterval: "250", lastServiceHours: "0", location: "Ангар №2",
};

describe("validateTask — проверка производственного задания", () => {
    test("корректное задание проходит проверку", () => {
        expect(validateTask(validTask, context)).toEqual({});
    });

    test("дата окончания раньше начала — ошибка", () => {
        const errors = validateTask({ ...validTask, endDate: "2026-12-20" }, context);
        expect(errors.endDate).toMatch(/раньше начала/);
    });

    test("слишком много плановых часов для периода", () => {
        const errors = validateTask({ ...validTask, plannedHours: "40" }, context); // 2 дня * 12 ч = 24
        expect(errors.plannedHours).toMatch(/Не больше 24/);
    });

    test("техника занята другим заданием в эти даты", () => {
        const errors = validateTask({ ...validTask, startDate: "2026-12-17", endDate: "2026-12-19" }, context);
        expect(errors.machineId).toMatch(/занята: «Вспашка»/);
        expect(errors.operatorId).toMatch(/занят: «Вспашка»/);
    });

    test("выполненные задания не мешают планированию", () => {
        const errors = validateTask({ ...validTask, startDate: "2026-12-02", endDate: "2026-12-02", plannedHours: "8" }, context);
        expect(errors).toEqual({});
    });

    test("при редактировании задание не конфликтует само с собой", () => {
        const editing = { ...validTask, id: 10, startDate: "2026-12-14", endDate: "2026-12-18", plannedHours: "30", status: "in_progress" };
        expect(validateTask(editing, context)).toEqual({});
    });

    test("технику в ремонте можно назначить только на ТО и ремонт", () => {
        expect(validateTask({ ...validTask, machineId: "2" }, context).machineId).toMatch(/в ремонте/);
        expect(validateTask({ ...validTask, machineId: "2", workType: "service" }, context)).toEqual({});
    });

    test("списанную технику и неактивного исполнителя назначать нельзя", () => {
        expect(validateTask({ ...validTask, machineId: "3" }, context).machineId).toMatch(/списана/);
        expect(validateTask({ ...validTask, operatorId: "2" }, context).operatorId).toMatch(/неактивен/);
    });

    test("пустые обязательные поля", () => {
        const errors = validateTask({ ...validTask, title: "", machineId: "", operatorId: "", plannedHours: "0" }, context);
        expect(Object.keys(errors).sort()).toEqual(["machineId", "operatorId", "plannedHours", "title"]);
    });

    test("toTaskPayload приводит строки формы к числам", () => {
        expect(toTaskPayload(validTask)).toMatchObject({ machineId: 1, operatorId: 1, fieldId: null, plannedHours: 12 });
    });

    test("findConflict не ищет конфликт для отменённого задания", () => {
        expect(findConflict({ ...tasks[0], id: 99, status: "cancelled" }, tasks, "machineId")).toBeNull();
    });
});

describe("validateMachine — проверка карточки техники", () => {
    test("корректные данные", () => {
        expect(hasErrors(validateMachine(validMachine, machines))).toBe(false);
    });

    test("неверный формат и повтор инвентарного номера", () => {
        expect(validateMachine({ ...validMachine, invNumber: "123" }, machines).invNumber).toMatch(/Формат/);
        expect(validateMachine({ ...validMachine, invNumber: "МТС-001" }, machines).invNumber).toMatch(/уже есть/);
        // при редактировании своей записи номер не считается повтором
        expect(validateMachine({ ...validMachine, id: 1, invNumber: "МТС-001" }, machines).invNumber).toBeUndefined();
    });

    test("год, мощность и наработка на ТО", () => {
        const errors = validateMachine({ ...validMachine, year: "1950", power: "-5", lastServiceHours: "500" }, machines);
        expect(errors.year).toBeDefined();
        expect(errors.power).toBeDefined();
        expect(errors.lastServiceHours).toMatch(/больше текущей/);
    });
});

describe("validateOperator и validateMaintenance", () => {
    test("ФИО и телефон", () => {
        const ok = { fullName: "Иванов Иван Иванович", position: "Водитель", phone: "+373 777 00001", category: "B, C" };
        expect(validateOperator(ok, operators)).toEqual({});
        const bad = validateOperator({ ...ok, fullName: "иванов", phone: "777" }, operators);
        expect(bad.fullName).toBeDefined();
        expect(bad.phone).toMatch(/Формат/);
        expect(validateOperator({ ...ok, phone: "+373 777 21458" }, operators).phone).toMatch(/уже указан/);
    });

    test("запись ТО не может иметь наработку меньше прошлого ТО", () => {
        const values = { date: "2026-12-17", kind: "ТО-1", engineHours: "3900", description: "Замена масла", cost: "1500" };
        expect(validateMaintenance(values, machines[0]).engineHours).toMatch(/Не меньше/);
        expect(validateMaintenance({ ...values, engineHours: "4100" }, machines[0])).toEqual({});
    });
});
