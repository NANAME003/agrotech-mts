import { useNavigate, useParams } from "react-router-dom";
import { tasksApi } from "../../api/client.js";
import { useFarmData } from "../../hooks/useFarmData.js";
import TaskForm from "../../components/tasks/TaskForm.jsx";
import { Alert, Loading } from "../../components/ui/Feedback.jsx";
import PageHeader from "../../components/ui/PageHeader.jsx";

// Создание (/admin/tasks/new) и редактирование (/admin/tasks/:id/edit) производственного задания
function AdminTaskEdit() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data, loading, error, reload } = useFarmData(["tasks", "machines", "operators", "fields"]);
    const isEdit = id !== undefined;

    if (loading) return <Loading />;
    if (error) return <Alert onRetry={reload}>{error}</Alert>;

    const task = isEdit ? data.tasks.find((t) => t.id === Number(id)) : null;
    if (isEdit && !task) return <Alert>Задание не найдено</Alert>;

    async function handleSubmit(payload) {
        if (isEdit) await tasksApi.update(task.id, payload);
        else await tasksApi.create(payload);
        navigate("/admin/tasks");
    }

    return (
        <>
            <PageHeader
                title={isEdit ? "Изменение задания" : "Новое производственное задание"}
                subtitle="Система проверит, свободны ли техника и исполнитель на выбранные даты"
            />
            <TaskForm initial={task ?? {}} context={data} onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
        </>
    );
}

export default AdminTaskEdit;
