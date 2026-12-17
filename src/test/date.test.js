import { addDays, daysInclusive, formatDate, formatDayHeader, isValidISO, isWithin, rangesOverlap, startOfWeek, toISO } from "../utils/date.js";

describe("date.js — работа с датами", () => {
    test("addDays переходит через границу месяца и года", () => {
        expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
        expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    });

    test("startOfWeek возвращает понедельник", () => {
        expect(startOfWeek("2026-12-17")).toBe("2026-12-14"); // четверг -> понедельник
        expect(startOfWeek("2026-12-20")).toBe("2026-12-14"); // воскресенье -> понедельник
        expect(startOfWeek("2026-12-14")).toBe("2026-12-14");
    });

    test("daysInclusive считает дни включительно", () => {
        expect(daysInclusive("2026-12-14", "2026-12-16")).toBe(3);
        expect(daysInclusive("2026-12-14", "2026-12-14")).toBe(1);
    });

    test("rangesOverlap учитывает общие границы", () => {
        expect(rangesOverlap("2026-12-01", "2026-12-05", "2026-12-05", "2026-12-07")).toBe(true);
        expect(rangesOverlap("2026-12-01", "2026-12-04", "2026-12-05", "2026-12-07")).toBe(false);
    });

    test("isWithin и форматирование", () => {
        expect(isWithin("2026-12-17", "2026-12-14", "2026-12-20")).toBe(true);
        expect(formatDate("2026-12-17")).toBe("17.12.2026");
        expect(formatDate(null)).toBe("—");
        expect(formatDayHeader("2026-12-17")).toEqual({ weekday: "Чт", label: "17.12" });
        expect(toISO(new Date(2026, 0, 5))).toBe("2026-01-05");
    });

    test("isValidISO отклоняет несуществующие даты и неверный формат", () => {
        expect(isValidISO("2026-12-17")).toBe(true);
        expect(isValidISO("2026-02-31")).toBe(false);
        expect(isValidISO("17.12.2026")).toBe(false);
        expect(isValidISO(undefined)).toBe(false);
    });
});
