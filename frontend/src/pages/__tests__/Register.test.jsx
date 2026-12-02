
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Register from '../Register';
import { useAuth } from '../../context/AuthContext';
import { register } from '../../api/auth';
import toast from 'react-hot-toast';

const mockNavigate = vi.fn();
const mockLogin = vi.fn();

vi.mock('../../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

vi.mock('../../api/auth', () => ({
  register: vi.fn(),
}));

vi.mock('react-hot-toast', () => ({
  default: {
    error: vi.fn(),
    success: vi.fn(),
  },
}));

vi.mock('../../components/common/ApiStatus', () => ({
  default: () => null,
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();

  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderRegister() {
  useAuth.mockReturnValue({ login: mockLogin });

  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Register />
    </MemoryRouter>
  );
}

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Name'), {
    target: { value: 'Aditya Chauhan' },
  });

  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'aditya@example.com' },
  });

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'Password123!' },
  });

  fireEvent.change(screen.getByLabelText('Confirm password'), {
    target: { value: 'Password123!' },
  });
}

describe('Register page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the registration form', () => {
    renderRegister();

    expect(
      screen.getByRole('heading', { name: 'Create your account' })
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm password')).toBeInTheDocument();
  });

  it('shows validation errors for invalid input', async () => {
    renderRegister();

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Password123!' },
    });

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'Different123!' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    expect(await screen.findByText('Enter your name.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Passwords do not match.')).toBeInTheDocument();

    expect(register).not.toHaveBeenCalled();
  });

  it('shows an error when passwords do not match', async () => {
    renderRegister();

    fillValidForm();

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'Different123!' },
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    expect(
      await screen.findByText('Passwords do not match.')
    ).toBeInTheDocument();

    expect(register).not.toHaveBeenCalled();
  });

  it('registers the user, logs in, and redirects to dashboard', async () => {
    register.mockResolvedValue({
      id: 1,
      name: 'Aditya Chauhan',
      email: 'aditya@example.com',
    });

    mockLogin.mockResolvedValue({
      id: 1,
      name: 'Aditya Chauhan',
      email: 'aditya@example.com',
    });

    renderRegister();
    fillValidForm();

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        name: 'Aditya Chauhan',
        email: 'aditya@example.com',
        password: 'Password123!',
      });
    });

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        email: 'aditya@example.com',
        password: 'Password123!',
      });
    });

    await waitFor(() => {
      expect(mockNavigate).toHaveBeenCalledWith('/dashboard', {
        replace: true,
      });
    });

    expect(toast.success).toHaveBeenCalledWith(
      'Account created. Welcome to Nexora.'
    );
  });

  it('shows an error when registration API fails', async () => {
    register.mockRejectedValue(new Error('Registration failed'));

    renderRegister();
    fillValidForm();

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });

    expect(mockLogin).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
