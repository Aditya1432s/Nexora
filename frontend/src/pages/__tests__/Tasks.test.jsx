

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import Tasks from '../Tasks';
import { useTasks } from '../../context/TasksContext';
import toast from 'react-hot-toast';

vi.mock('../../context/TasksContext', () => ({
  useTasks: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

const mockTasks = [
  {
    id: 1,
    title: 'Complete React project',
    description: 'Finish the Nexora frontend',
    priority: 'High',
    status: 'Pending',
    due_date: '2027-01-15T12:00:00',
    created_at: '2026-12-01T10:00:00',
  },
  {
    id: 2,
    title: 'Study database concepts',
    description: 'Revise SQL and DBMS',
    priority: 'Medium',
    status: 'In Progress',
    due_date: '2027-01-20T12:00:00',
    created_at: '2026-12-02T10:00:00',
  },
  {
    id: 3,
    title: 'Practice DSA',
    description: 'Solve array problems',
    priority: 'Low',
    status: 'Completed',
    due_date: '2027-01-25T12:00:00',
    created_at: '2026-12-03T10:00:00',
  },
];

const mockReload = vi.fn();
const mockUpdate = vi.fn();
const mockRemove = vi.fn();
const mockOpenForm = vi.fn();

function renderTasks(overrides = {}) {
  useTasks.mockReturnValue({
    tasks: mockTasks,
    loading: false,
    error: null,
    reload: mockReload,
    update: mockUpdate,
    remove: mockRemove,
    openForm: mockOpenForm,
    ...overrides,
  });

  return render(<Tasks />);
}

describe('Tasks page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the task list', () => {
    renderTasks();

    expect(
      screen.getByRole('heading', { name: 'Tasks' })
    ).toBeInTheDocument();

    expect(screen.getByText('Complete React project')).toBeInTheDocument();
    expect(screen.getByText('Study database concepts')).toBeInTheDocument();
    expect(screen.getByText('Practice DSA')).toBeInTheDocument();
    expect(screen.getByText('3 tasks in total')).toBeInTheDocument();
  });

  it('opens the new task form', () => {
    renderTasks();

    fireEvent.click(screen.getByRole('button', { name: /new task/i }));

    expect(mockOpenForm).toHaveBeenCalledWith();
  });

  it('filters tasks by search text', () => {
    renderTasks();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search tasks' }), {
      target: { value: 'SQL' },
    });

    expect(screen.getByText('Study database concepts')).toBeInTheDocument();
    expect(screen.queryByText('Complete React project')).not.toBeInTheDocument();
    expect(screen.queryByText('Practice DSA')).not.toBeInTheDocument();
  });

  it('filters tasks by status', () => {
    renderTasks();

    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by status' }), {
      target: { value: 'Pending' },
    });

    expect(screen.getByText('Complete React project')).toBeInTheDocument();
    expect(screen.queryByText('Study database concepts')).not.toBeInTheDocument();
    expect(screen.queryByText('Practice DSA')).not.toBeInTheDocument();
  });

  it('filters tasks by priority', () => {
    renderTasks();

    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by priority' }), {
      target: { value: 'High' },
    });

    expect(screen.getByText('Complete React project')).toBeInTheDocument();
    expect(screen.queryByText('Study database concepts')).not.toBeInTheDocument();
    expect(screen.queryByText('Practice DSA')).not.toBeInTheDocument();
  });

  it('clears filters when no tasks match', () => {
    renderTasks();

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search tasks' }), {
      target: { value: 'nonexistent task' },
    });

    expect(
      screen.getByText('No tasks match your filters')
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(screen.getByText('Complete React project')).toBeInTheDocument();
    expect(screen.getByText('Study database concepts')).toBeInTheDocument();
    expect(screen.getByText('Practice DSA')).toBeInTheDocument();
  });

  it('shows an empty state when there are no tasks', () => {
    renderTasks({ tasks: [] });

    expect(screen.getByText('No tasks yet')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create a task/i })).toBeInTheDocument();
  });

  it('shows the loading state', () => {
    renderTasks({ loading: true, tasks: [] });

    expect(screen.getByLabelText('Loading tasks')).toBeInTheDocument();
  });

  it('shows an error and retries loading tasks', () => {
    renderTasks({ error: 'Could not load tasks.' });

    expect(screen.getByText('Could not load tasks.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    expect(mockReload).toHaveBeenCalled();
  });

  it('updates a task status', async () => {
    mockUpdate.mockResolvedValue({ ...mockTasks[0], status: 'In Progress' });

    renderTasks();

    fireEvent.change(
      screen.getByRole('combobox', { name: 'Status for Complete React project' }),
      { target: { value: 'In Progress' } }
    );

    await waitFor(() => {
      expect(mockUpdate).toHaveBeenCalledWith(1, {
        status: 'In Progress',
      });
    });

    expect(toast.success).toHaveBeenCalledWith('Moved to In Progress.');
  });

  it('asks for confirmation before deleting a task', () => {
    renderTasks();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Complete React project' })
    );

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText(/Complete React project.*permanently deleted/i)).toBeInTheDocument();
    expect(mockRemove).not.toHaveBeenCalled();
  });

  it('deletes a task after confirmation', async () => {
    mockRemove.mockResolvedValue(undefined);

    renderTasks();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Complete React project' })
    );

    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Delete task',
      })
    );

    await waitFor(() => {
      expect(mockRemove).toHaveBeenCalledWith(1);
    });

    expect(toast.success).toHaveBeenCalledWith('Task deleted.');
  });

  it('cancels task deletion', () => {
    renderTasks();

    fireEvent.click(
      screen.getByRole('button', { name: 'Delete Complete React project' })
    );

    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: 'Cancel',
      })
    );

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(mockRemove).not.toHaveBeenCalled();
  });
});
