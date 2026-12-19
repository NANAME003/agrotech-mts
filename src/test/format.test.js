import { formatHours, formatMoney, formatNumber } from "../utils/format.js";

// Intl для ru-RU разделяет разряды неразрывным пробелом
const nbsp = (s) => s.replace(/\s/g, " ");

describe("Формат чисел", () => {
    test("разряды разделяются пробелом, дробная часть округляется", () => {
        expect(nbsp(formatNumber(4210))).toBe("4 210");
        expect(nbsp(formatNumber(21550.4))).toBe("21 550");
        expect(formatNumber(250)).toBe("250");
    });

    test("моточасы и рубли в одном формате", () => {
        expect(nbsp(formatHours(6120))).toBe("6 120 м/ч");
        expect(nbsp(formatMoney("2350"))).toBe("2 350 руб.");
    });

    test("пустое или нечисловое значение превращается в ноль", () => {
        expect(formatNumber(undefined)).toBe("0");
        expect(formatMoney("")).toBe("0 руб.");
    });
});
