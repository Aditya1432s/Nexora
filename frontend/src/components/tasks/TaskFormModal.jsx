import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import Spinner from '../common/Spinner';
import { Field } from '../common/Field';
import { PRIORITIES, STATUSES } from '../../utils/constants';
import { fromInputValue, toInputValue } from '../../utils/format';
import { getErrorMessage } from '../../utils/errors';

const EMPTY = { title: '', description: '', due: '', priority: 'Medium', status: 'Pending' };

// Create (task = null) or edit (task = TaskOut). Edits send only the changed fields (PATCH).
export default function TaskFormModal({ open, task, onClose, onCreate, onUpdate }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const editing = Boolean(task);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setValues(
      task
        ? {
            title: task.title,
            description: task.description ?? '',
            due: toInputValue(task.due_date),
            priority: task.priority,
            status: task.status,
          }
        : EMPTY
    );
  }, [open, task]);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const title = values.title.trim();
    if (!title) return setErrors({ title: 'Enter a task title.' });
    if (title.length > 200) return setErrors({ title: 'Keep the title to 200 characters or fewer.' });
    setErrors({});

    const description = values.description.trim() || null;
    const due_date = fromInputValue(values.due);

    setSaving(true);
    try {
      if (editing) {
        const patch = {};
        if (title !== task.title) patch.title = title;
        if (description !== (task.description || null)) patch.description = description;
        if (values.due !== toInputValue(task.due_date)) patch.due_date = due_date;
        if (values.priority !== task.priority) patch.priority = values.priority;
        if (values.status !== task.status) patch.status = values.status;
        if (Object.keys(patch).length === 0) {
          toast('No changes to save.');
        } else {
          await onUpdate(task.id, patch);
          toast.success('Task updated.');
        }
      } else {
        await onCreate({ title, description, due_date, priority: values.priority, status: values.status });
        toast.success('Task created.');
      }
      onClose();
    } catch (err) {
      toast.error(getErrorMessage(err, editing ? 'Could not update the task.' : 'Could not create the task.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={saving ? () => {} : onClose} title={editing ? 'Edit task' : 'New task'}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field id="task-title" label="Title" error={errors.title}>
          <input
            id="task-title"
            className={`input ${errors.title ? 'input-error' : ''}`}
            value={values.title}
            onChange={set('title')}
            maxLength={200}
            autoFocus
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            placeholder="What needs to get done?"
          />
        </Field>
        <Field id="task-description" label="Description">
          <textarea id="task-description" rows={3} className="input resize-y" value={values.description} onChange={set('description')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="task-priority" label="Priority">
            <select id="task-priority" className="input" value={values.priority} onChange={set('priority')}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </Field>
          <Field id="task-status" label="Status">
            <select id="task-status" className="input" value={values.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>
        <Field id="task-due" label="Due date">
          <input id="task-due" type="datetime-local" className="input" value={values.due} onChange={set('due')} />
        </Field>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving && <Spinner />}
            {editing ? 'Save changes' : 'Create task'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
