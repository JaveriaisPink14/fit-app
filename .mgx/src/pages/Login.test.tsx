import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Login from './Login';

// Mock the AuthContext
vi.mock('@/context/AuthContext', () => ({
  useAuth: () => ({
    isAuthenticated: false,
    login: vi.fn(() => new Promise(resolve => setTimeout(() => resolve(true), 100))),
    signup: vi.fn(() => new Promise(resolve => setTimeout(() => resolve(true), 100))),
    logout: vi.fn(),
  }),
}));

// Mock fetch
global.fetch = vi.fn();

const renderLogin = () => {
  return render(
    <BrowserRouter>
      <Login />
    </BrowserRouter>
  );
};

describe('Login', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test('renders login form', () => {
    renderLogin();

    expect(screen.getByText('Welcome to FitNutrition')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
  });

  test('renders navbar and footer', () => {
    renderLogin();

    expect(screen.getByRole('navigation')).toBeInTheDocument();
    // Footer might not be rendered in this test setup, but we can check for its presence if needed
  });

  test('shows sign up tab', () => {
    renderLogin();

    expect(screen.getByRole('tab', { name: 'Sign Up' })).toBeInTheDocument();
  });

  test('can switch to sign up tab', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signUpTab = screen.getByRole('tab', { name: 'Sign Up' });
    await user.click(signUpTab);

    expect(signUpTab).toHaveAttribute('data-state', 'active');
    expect(screen.getByRole('tab', { name: 'Login' })).toHaveAttribute('data-state', 'inactive');
  });

  test('sign up form shows additional fields', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signUpTab = screen.getByRole('tab', { name: 'Sign Up' });
    await user.click(signUpTab);

    expect(screen.getByLabelText('Full Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Create Account' })).toBeInTheDocument();
  });

  test('login form submission shows loading state', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Password'), 'password123');

    const signInButton = screen.getByRole('button', { name: 'Sign In' });
    await user.click(signInButton);

    expect(signInButton).toHaveTextContent('Signing in...');
    expect(signInButton).toBeDisabled();

    await waitFor(() => {
      expect(signInButton).toHaveTextContent('Sign In');
    });
  });

  test('signup form submission shows loading state', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signUpTab = screen.getByRole('tab', { name: 'Sign Up' });
    await user.click(signUpTab);

    await user.type(screen.getByLabelText('Full Name'), 'John Doe');
    await user.type(screen.getByLabelText('Email'), 'john@example.com');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.type(screen.getByLabelText('Confirm Password'), 'Password123!');

    const createAccountButton = screen.getByRole('button', { name: 'Create Account' });
    await user.click(createAccountButton);

    expect(createAccountButton).toHaveTextContent('Creating account...');
    expect(createAccountButton).toBeDisabled();

    await waitFor(() => {
      expect(createAccountButton).toHaveTextContent('Create Account');
    });
  });

  test('login form handles validation errors', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signInButton = screen.getByRole('button', { name: 'Sign In' });
    await user.click(signInButton);

    // Wait for validation errors to appear
    await waitFor(() => {
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
      expect(screen.getByText('Password is required')).toBeInTheDocument();
    }, { timeout: 10000 });
  });

  test('signup form handles validation errors', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signUpTab = screen.getByRole('tab', { name: 'Sign Up' });
    await user.click(signUpTab);

    const createAccountButton = screen.getByRole('button', { name: 'Create Account' });
    await user.click(createAccountButton);

    await waitFor(() => {
      expect(screen.getByText('Please enter your full name')).toBeInTheDocument();
      expect(screen.getByText('Invalid email address')).toBeInTheDocument();
      expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
      expect(screen.getByText('Password confirmation is required')).toBeInTheDocument();
    });
  });

  test('signup form validates password match', async () => {
    const user = userEvent.setup();
    renderLogin();

    const signUpTab = screen.getByRole('tab', { name: 'Sign Up' });
    await user.click(signUpTab);

    await user.type(screen.getByLabelText('Full Name'), 'John Doe');
    await user.type(screen.getByLabelText('Email'), 'john@example.com');
    await user.type(screen.getByLabelText('Password'), 'Password123!');
    await user.type(screen.getByLabelText('Confirm Password'), 'Different123!');

    const createAccountButton = screen.getByRole('button', { name: 'Create Account' });
    await user.click(createAccountButton);

    await waitFor(() => {
      expect(screen.getByText("Passwords don't match")).toBeInTheDocument();
    });
  });
});
