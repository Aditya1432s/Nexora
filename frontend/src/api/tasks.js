import api from './axios';

// GET /api/v1/tasks -> TaskOut[]  (plain array, no pagination in the spec)
export async function listTasks() {
  const { data } = await api.get('/api/v1/tasks');
  return data;
}

// POST /api/v1/tasks -> TaskOut (201)
// body: { title, description?, due_date? (ISO date-time), priority, status }
export async function createTask(payload) {
  const { data } = await api.post('/api/v1/tasks', payload);
  return data;
}

// PATCH /api/v1/tasks/{id} -> TaskOut. Send only the fields that changed.
export async function updateTask(id, patch) {
  const { data } = await api.patch(`/api/v1/tasks/${id}`, patch);
  return data;
}

// DELETE /api/v1/tasks/{id} -> 204
export async function deleteTask(id) {
  await api.delete(`/api/v1/tasks/${id}`);
}
