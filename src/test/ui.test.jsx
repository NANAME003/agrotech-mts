import { render, screen } from "@testing-library/react";
import BarList from "../components/ui/BarList.jsx";
import FormField from "../components/ui/FormField.jsx";
import StatusBadge from "../components/ui/StatusBadge.jsx";
import { Alert, EmptyState } from "../components/ui/Feedback.jsx";
import { inputClass } from "../components/ui/styles.js";

describe("UI-компоненты", () => {
    test("StatusBadge выводит подпись статуса техники и задания", () => {
        render(<><StatusBadge status="repair" /><StatusBadge kind="task" status="done" /></>);
        expect(screen.getByText("В ремонте")).toBeInTheDocument();
        expect(screen.getByText("Выполнено")).toBeInTheDocument();
    });

    test("StatusBadge с неизвестным статусом показывает прочерк", () => {
        render(<StatusBadge status="unknown" />);
        expect(screen.getByText("—")).toBeInTheDocument();
    });

    test("BarList строит полосы и выводит заглушку без данных", () => {
        const { rerender } = render(<BarList rows={[{ label: "Беларус", value: 50 }]} max={100} unit="%" />);
        expect(screen.getByText("Беларус")).toBeInTheDocument();
        expect(screen.getByText("50%")).toBeInTheDocument();
        rerender(<BarList rows={[]} />);
        expect(screen.getByText("Нет данных")).toBeInTheDocument();
    });

    test("FormField показывает ошибку вместо подсказки", () => {
        render(<FormField label="Модель" htmlFor="name" error="Укажите модель" hint="подсказка"><input id="name" /></FormField>);
        expect(screen.getByLabelText("Модель")).toBeInTheDocument();
        expect(screen.getByRole("alert")).toHaveTextContent("Укажите модель");
        expect(screen.queryByText("подсказка")).not.toBeInTheDocument();
    });

    test("inputClass подсвечивает поле с ошибкой", () => {
        expect(inputClass(true)).toContain("border-red-400");
        expect(inputClass(false)).toContain("border-stone-300");
    });

    test("Alert и EmptyState", () => {
        render(<><Alert type="success">Сохранено</Alert><EmptyState title="Пусто" hint="Сбросьте фильтры" /></>);
        expect(screen.getByRole("alert")).toHaveTextContent("Сохранено");
        expect(screen.getByText("Сбросьте фильтры")).toBeInTheDocument();
    });
});
