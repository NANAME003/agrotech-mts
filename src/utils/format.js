// Единый формат чисел на всех экранах: пробел между разрядами, единица через пробел.
// Пример: formatHours(4210) -> "4 210 м/ч", formatMoney(21550) -> "21 550 руб."

const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 });

// Целое число с разделителем разрядов
export function formatNumber(value) {
    return numberFormat.format(Number(value) || 0);
}

// Моточасы (м/ч)
export function formatHours(value) {
    return `${formatNumber(value)} м/ч`;
}

// Сумма в рублях
export function formatMoney(value) {
    return `${formatNumber(value)} руб.`;
}
