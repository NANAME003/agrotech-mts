import { expect, test } from "@playwright/test";

// Сквозные тесты ключевых сценариев. Если задана переменная SHOTS_DIR,
// тест сохраняет снимки экрана (используются в отчёте по практике).
const SHOTS = process.env.SHOTS_DIR;
// SHOTS_DATE (ГГГГ-ММ-ДД) фиксирует «сегодня» в браузере, чтобы снимки совпадали с датой в отчёте
const SHOTS_DATE = process.env.SHOTS_DATE;

async function shot(page, name, options = {}) {
    if (!SHOTS) return;
    // при снимке всей страницы прокручиваем наверх, иначе закреплённая шапка попадает в середину снимка
    if (options.fullPage) await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `${SHOTS}/${name}.png`, ...options });
}

test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
    page.on("dialog", (dialog) => dialog.accept()); // подтверждение удаления
    if (SHOTS_DATE) await page.clock.setFixedTime(new Date(`${SHOTS_DATE}T10:00:00`));
});

test("главная страница показывает сводку по парку", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Обзор парка техники" })).toBeVisible();
    await expect(page.getByText("Всего техники")).toBeVisible();
    await expect(page.getByText("Требуется ТО")).toBeVisible();
    await shot(page, "01_home", { fullPage: true });
});

test("реестр техники: поиск и фильтры сохраняются в адресе", async ({ page }) => {
    await page.goto("/machines");
    await expect(page.getByText("Найдено: 14")).toBeVisible();
    await shot(page, "02_registry", { fullPage: true });

    await page.getByLabel("Вид техники").selectOption("tractor");
    await page.getByPlaceholder("Инв. номер, модель, марка, место").fill("беларус");
    await expect(page.getByText("Найдено: 2")).toBeVisible();
    await expect(page).toHaveURL(/type=tractor/);
    await shot(page, "03_registry_filter");
});

test("карточка техники и журнал ТО", async ({ page }) => {
    await page.goto("/machines/1");
    await expect(page.getByRole("heading", { name: "Беларус 1221.2" })).toBeVisible();
    await page.getByRole("button", { name: /Вспашка зяби/ }).click();
    await expect(page.getByText("Мельник Олег Петрович", { exact: false })).toBeVisible();
    await shot(page, "04_machine_card", { fullPage: true });
});

test("график использования: неделя, две недели, карточка задания", async ({ page }) => {
    await page.goto("/schedule");
    await expect(page.getByRole("heading", { name: "График использования техники" })).toBeVisible();
    await shot(page, "05_schedule", { fullPage: true });

    await page.setViewportSize({ width: 1700, height: 900 }); // 14 колонок дней помещаются без прокрутки
    await page.getByRole("button", { name: "2 недели" }).click();
    await page.getByRole("button", { name: "Вывоз подсолнечника на маслозавод" }).click();
    await expect(page.getByText("Ковальчук Сергей Иванович", { exact: false })).toBeVisible();
    await expect(page).toHaveURL(/days=14/);
    await shot(page, "06_schedule_2weeks", { fullPage: true });
});

test("админ-панель: статистика", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Статистика" })).toBeVisible();
    await expect(page.getByText("Средняя загрузка")).toBeVisible();
    await shot(page, "07_admin_stats", { fullPage: true });
});

test("техника: валидация формы и добавление", async ({ page }) => {
    await page.goto("/admin/machines");
    await expect(page.getByRole("link", { name: "Беларус 1221.2" }).first()).toBeVisible();
    await shot(page, "08_admin_machines");

    await page.getByRole("link", { name: "Добавить технику" }).click();
    await page.getByLabel("Инвентарный номер").fill("12");
    await page.getByLabel("Год выпуска").fill("1960");
    await page.getByLabel("Наработка на последнем ТО").fill("500");
    await page.getByRole("button", { name: "Добавить технику" }).click();
    await expect(page.getByText(/Проверьте форму: ошибок/)).toBeVisible();
    await expect(page.getByText("Формат: МТС-001")).toBeVisible();
    await shot(page, "09_machine_form_errors", { fullPage: true });

    await page.getByLabel("Инвентарный номер").fill("МТС-015");
    await page.getByLabel("Модель").fill("Беларус 3522.5");
    await page.getByLabel("Производитель").fill("МТЗ");
    await page.getByLabel("Год выпуска").fill("2023");
    await page.getByLabel("Мощность, л.с.").fill("355");
    await page.getByLabel("Наработка, моточасов").fill("120");
    await page.getByLabel("Наработка на последнем ТО").fill("0");
    await page.getByLabel("Место стоянки").fill("Ангар №2");
    await page.getByRole("button", { name: "Добавить технику" }).click();
    await expect(page).toHaveURL(/\/admin\/machines$/);
    await expect(page.getByRole("link", { name: "Беларус 3522.5" }).first()).toBeVisible();
    await shot(page, "10_machine_created");
});

test("задания: проверка занятости техники и создание задания", async ({ page }) => {
    await page.goto("/admin/tasks");
    await expect(page.getByRole("heading", { name: "Производственные задания" })).toBeVisible();
    await shot(page, "11_admin_tasks", { fullPage: true });

    await page.getByRole("link", { name: "Новое задание" }).click();
    await page.getByLabel("Название задания").fill("Вспашка зяби, поле «Центральное»");
    await page.getByLabel("Дата начала").fill("2026-12-17");
    await page.getByLabel("Дата окончания").fill("2026-12-18");
    await page.getByLabel("Техника").selectOption("1"); // Беларус 1221.2 занят вспашкой до 18.12
    // неактивный исполнитель в списке заблокирован (disabled) — выбрать его нельзя
    await expect(page.getByRole("option", { name: /Шевчук.*неактивен/ })).toBeDisabled();
    await page.getByLabel("Исполнитель").selectOption("1"); // Петров И.Н. занят рыхлением 17–21.12
    await page.getByLabel("Плановые часы").fill("16");
    await page.getByRole("button", { name: "Создать задание" }).click();
    await expect(page.getByText(/Техника занята: «Вспашка зяби, поле «Лесная балка»»/)).toBeVisible();
    await expect(page.getByText(/Исполнитель занят: «Глубокое рыхление/)).toBeVisible();
    await shot(page, "12_task_conflict", { fullPage: true });

    // переносим работы на 28–29.12, когда техника и исполнитель свободны
    await page.getByLabel("Дата начала").fill("2026-12-28");
    await page.getByLabel("Дата окончания").fill("2026-12-29");
    await page.getByLabel("Техника").selectOption("14"); // Lemken EurOpal 7
    await page.getByLabel("Исполнитель").selectOption("3"); // Мельник О.П.
    await page.getByLabel("Место работ").selectOption("5");
    await page.getByRole("button", { name: "Создать задание" }).click();
    await expect(page).toHaveURL(/\/admin\/tasks$/);
    await expect(page.getByText("Вспашка зяби, поле «Центральное»")).toBeVisible();

    // быстрая смена статуса: «Начать» переводит задание в работу
    const row = page.getByRole("row", { name: /поле «Центральное»/ });
    await row.getByRole("button", { name: "Начать" }).click();
    await expect(page.getByText(/статус «В работе»/)).toBeVisible();
    await shot(page, "13_task_created");
});

test("исполнители: проверка формы", async ({ page }) => {
    await page.goto("/admin/operators");
    await page.getByRole("button", { name: "Добавить" }).click();
    await page.getByLabel("ФИО").fill("сидоров");
    await page.getByLabel("Телефон").fill("+373 777 21458");
    await page.getByRole("button", { name: "Сохранить" }).click();
    await expect(page.getByText("Фамилия Имя Отчество с заглавных букв")).toBeVisible();
    await expect(page.getByText("Этот телефон уже указан у другого исполнителя")).toBeVisible();
    await shot(page, "14_operators_form", { fullPage: true });
});

test("журнал ТО: после планового ТО техника снова исправна", async ({ page }) => {
    await page.goto("/machines/5");
    await expect(page.getByText("На ТО").first()).toBeVisible();
    await expect(page.getByText("через 20 м/ч")).toBeVisible(); // 1750 + 250 − 1980
    await page.getByLabel("Вид работ").selectOption("Сезонное ТО");
    await page.getByLabel("Наработка, м/ч").fill("1985");
    await page.getByLabel("Стоимость, руб.").fill("6350");
    await page.getByLabel("Выполненные работы").fill("Сезонное ТО, консервация молотилки и жатки");
    await page.getByRole("button", { name: "Добавить запись" }).click();
    await expect(page.getByText(/Запись «Сезонное ТО»/)).toBeVisible();
    await expect(page.getByText("Исправна").first()).toBeVisible();
    await expect(page.getByText("через 250 м/ч")).toBeVisible(); // счётчик ресурса до ТО обнулён
    await shot(page, "15_maintenance", { fullPage: true });
});

test("адаптивная вёрстка на экране телефона", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Открыть меню" }).click();
    await expect(page.getByRole("link", { name: "Админ-панель" })).toBeVisible();
    await shot(page, "16_mobile_menu");

    await page.goto("/machines");
    await expect(page.getByText("Найдено: 15")).toBeVisible(); // 14 + добавленная в тесте техника
    await shot(page, "17_mobile_registry");
    await page.goto("/schedule");
    await expect(page.getByRole("heading", { name: "График использования техники" })).toBeVisible();
    await shot(page, "18_mobile_schedule");
});

test("неизвестный адрес и ошибка связи с сервером", async ({ page }) => {
    await page.goto("/nesushchestvuyushchaya-stranica");
    await expect(page.getByRole("heading", { name: "Страница не найдена" })).toBeVisible();
    await shot(page, "19_not_found");

    await page.route("http://localhost:3001/**", (route) => route.abort());
    await page.goto("/machines");
    await expect(page.getByText(/Нет связи с сервером/)).toBeVisible();
    await shot(page, "20_no_server");
});

test("REST API json-server отвечает данными", async ({ page }) => {
    await page.setViewportSize({ width: 560, height: 400 });
    const response = await page.goto("http://localhost:3001/machines/1");
    expect(response.status()).toBe(200);
    const machine = await response.json();
    expect(machine.invNumber).toBe("МТС-001");
    await shot(page, "21_api_json");
});
