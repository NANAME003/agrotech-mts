import { useNavigate, useParams } from "react-router-dom";
import { machinesApi } from "../../api/client.js";
import { useFarmData } from "../../hooks/useFarmData.js";
import MachineForm from "../../components/machines/MachineForm.jsx";
import { Alert, Loading } from "../../components/ui/Feedback.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";

// Страница добавления (/admin/machines/new) и редактирования (/admin/machines/:id/edit) техники
function AdminMachineEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data, loading, error, reload } = useFarmData(["machines"]);
    const isEdit = id !== undefined;

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const machine = isEdit ? data.machines.find((m) => m.id === Number(id)) : null;
    if (isEdit && !machine) return <Alert>Техника не найдена</Alert>;

    async function handleSubmit(payload) {
        if (isEdit) await machinesApi.update(machine.id, payload); // PATCH /machines/:id
        else await machinesApi.create(payload); // POST /machines
        navigate("/admin/machines");
    }

    return (
        <>
            <PageHeader
                title={isEdit ? `Изменение: ${machine.name}` : "Новая техника"}
                subtitle={isEdit ? machine.invNumber : "Заполните сведения о технике"}
            />
            {/* Форма создаётся только после загрузки данных: useState берёт начальное значение один раз */}
            <MachineForm
                initial={machine ? { ...machine, year: String(machine.year) } : {}}
                machines={data.machines}
                onSubmit={handleSubmit}
                onCancel={() => navigate(-1)}
            />
        </>
    );
}

export default AdminMachineEdit;
