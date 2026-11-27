import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as tasksApi from '../api/tasks';
import { getErrorMessage } from '../utils/errors';
import TaskFormModal from '../components/tasks/TaskFormModal';

const TasksContext = createContext(null);

// Holds the signed-in user's tasks for all dashboard pages, plus the shared
// create/edit modal so "New task" works from anywhere.
export function TasksProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({ open: false, task: null });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setTasks(await tasksApi.listTasks());
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your tasks.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // These throw on failure so callers can show the backend's message.
  const create = useCallback(async (payload) => {
    const task = await tasksApi.createTask(payload);
    setTasks((prev) => [task, ...prev]);
    return task;
  }, []);

  const update = useCallback(async (id, patch) => {
    const task = await tasksApi.updateTask(id, patch);
    setTasks((prev) => prev.map((t) => (t.id === id ? task : t)));
    return task;
  }, []);

  const remove = useCallback(async (id) => {
    await tasksApi.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const openForm = useCallback((task = null) => setForm({ open: true, task }), []);
  const closeForm = useCallback(() => setForm({ open: false, task: null }), []);

  const value = useMemo(
    () => ({ tasks, loading, error, reload: load, create, update, remove, openForm }),
    [tasks, loading, error, load, create, update, remove, openForm]
  );

  return (
    <TasksContext.Provider value={value}>
      {children}
      <TaskFormModal open={form.open} task={form.task} onClose={closeForm} onCreate={create} onUpdate={update} />
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used inside TasksProvider');
  return ctx;
}
