import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import MainLayout from "./layouts/MainLayout.jsx";
import HomePage from "./pages/HomePage.jsx";
import MachinesPage from "./pages/MachinesPage.jsx";
import MachineDetailsPage from "./pages/MachineDetailsPage.jsx";
import SchedulePage from "./pages/SchedulePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import { Loading } from "./components/ui/Feedback.jsx";

// Административная панель загружается «лениво» (отдельным файлом JS) только при переходе в /admin.
// Так пользователь, который смотрит реестр и график, не скачивает лишний код.
const AdminLayout = lazy(() => import("./layouts/AdminLayout.jsx"));
const AdminStats = lazy(() => import("./pages/admin/AdminStats.jsx"));
const AdminMachines = lazy(() => import("./pages/admin/AdminMachines.jsx"));
const AdminMachineEdit = lazy(() => import("./pages/admin/AdminMachineEdit.jsx"));
const AdminTasks = lazy(() => import("./pages/admin/AdminTasks.jsx"));
const AdminTaskEdit = lazy(() => import("./pages/admin/AdminTaskEdit.jsx"));
const AdminOperators = lazy(() => import("./pages/admin/AdminOperators.jsx"));

// Карта маршрутов приложения (клиентская маршрутизация React Router DOM)
function App() {
    return (
        <Suspense fallback={<Loading text="Загрузка раздела…" />}>
            <Routes>
                <Route element={<MainLayout />}>
                    <Route index element={<HomePage />} />
                    <Route path="machines" element={<MachinesPage />} />
                    <Route path="machines/:id" element={<MachineDetailsPage />} />
                    <Route path="schedule" element={<SchedulePage />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>

                <Route path="admin" element={<AdminLayout />}>
                    <Route index element={<AdminStats />} />
                    <Route path="machines" element={<AdminMachines />} />
                    <Route path="machines/new" element={<AdminMachineEdit />} />
                    <Route path="machines/:id/edit" element={<AdminMachineEdit />} />
                    <Route path="tasks" element={<AdminTasks />} />
                    <Route path="tasks/new" element={<AdminTaskEdit />} />
                    <Route path="tasks/:id/edit" element={<AdminTaskEdit />} />
                    <Route path="operators" element={<AdminOperators />} />
                    <Route path="*" element={<NotFoundPage />} />
                </Route>
            </Routes>
        </Suspense>
    );
}

export default App;
