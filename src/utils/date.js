// Функции для работы с датами.
// В базе даты хранятся строкой "ГГГГ-ММ-ДД": такие строки удобно сравнивать
// обычными операторами < и >, потому что порядок символов совпадает с порядком дат.

const MS_IN_DAY = 24 * 60 * 60 * 1000;

const WEEKDAYS = ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"];

// "2026-12-17" -> объект Date (полночь по местному времени, без сдвига часового пояса)
export function parseISO(iso) {
    const [year, month, day] = iso.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Date -> "2026-12-17"
export function toISO(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

export function todayISO() {
    return toISO(new Date());
}

// Сдвигает дату на days дней (может быть отрицательным), возвращает новую строку
export function addDays(iso, days) {
    const date = parseISO(iso);
    date.setDate(date.getDate() + days);
    return toISO(date);
}

// Понедельник той недели, в которую попадает дата
export function startOfWeek(iso) {
    const day = parseISO(iso).getDay(); // 0 — воскресенье
    const shift = day === 0 ? -6 : 1 - day;
    return addDays(iso, shift);
}

// Количество дней между датами включительно: 14.12–16.12 -> 3
export function daysInclusive(fromISO, toISO_) {
    return Math.round((parseISO(toISO_) - parseISO(fromISO)) / MS_IN_DAY) + 1;
}

// Пересекаются ли два периода [aStart; aEnd] и [bStart; bEnd] (границы включаются)
export function rangesOverlap(aStart, aEnd, bStart, bEnd) {
    return aStart <= bEnd && bStart <= aEnd;
}

// Попадает ли дата в период
export function isWithin(iso, fromISO, toISO_) {
    return iso >= fromISO && iso <= toISO_;
}

// "2026-12-17" -> "17.12.2026"
export function formatDate(iso) {
    if (!iso) return "—";
    const [year, month, day] = iso.split("-");
    return `${day}.${month}.${year}`;
}

// "2026-12-17" -> { weekday: "Чт", label: "17.12" }
export function formatDayHeader(iso) {
    const date = parseISO(iso);
    const [, month, day] = iso.split("-");
    return { weekday: WEEKDAYS[date.getDay()], label: `${day}.${month}` };
}

// Проверка, что строка — настоящая дата в формате ГГГГ-ММ-ДД (31.02 не пройдёт)
export function isValidISO(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    return toISO(parseISO(value)) === value;
}
