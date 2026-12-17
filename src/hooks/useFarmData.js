import { useCallback, useEffect, useState } from "react";
import { fieldsApi, machinesApi, maintenanceApi, operatorsApi, tasksApi } from "../api/client.js";

const LOADERS = {
    machines: () => machinesApi.getAll(),
    operators: () => operatorsApi.getAll(),
    fields: () => fieldsApi.getAll(),
    tasks: () => tasksApi.getAll(),
    maintenance: () => maintenanceApi.getAll({ _sort: "date", _order: "desc" }),
};

// Хук загружает нужные коллекции с сервера ПАРАЛЛЕЛЬНО (Promise.all)
// и возвращает { data, loading, error, reload }.
// Пример: const { data } = useFarmData(["machines", "tasks"]); data.machines — массив техники.
export function useFarmData(collections) {
    const key = collections.join(",");
    const [version, setVersion] = useState(0);
    // result.id — какой запрос вернул эти данные; так мы понимаем, что загрузка ещё идёт
    const [result, setResult] = useState({ id: null, data: null, error: null });
    const requestId = `${key}#${version}`;

    // reload заставляет хук загрузить данные заново (например, после сохранения)
    const reload = useCallback(() => setVersion((v) => v + 1), []);

    useEffect(() => {
        let ignore = false; // защита: не обновлять состояние, если компонент уже закрыт
        const names = key.split(",");

        Promise.all(names.map((name) => LOADERS[name]()))
            .then((results) => {
                if (ignore) return;
                const data = Object.fromEntries(names.map((name, i) => [name, results[i]]));
                setResult({ id: requestId, data, error: null });
            })
            .catch((error) => {
                if (!ignore) setResult({ id: requestId, data: null, error: error.message });
            });

        return () => {
            ignore = true;
        };
    }, [key, requestId]);

    const pending = result.id !== requestId;
    return {
        data: result.data,
        // при повторной загрузке (reload) старые данные остаются на экране, без мигания индикатора
        loading: pending && result.data === null,
        error: pending ? null : result.error,
        reload,
    };
}
