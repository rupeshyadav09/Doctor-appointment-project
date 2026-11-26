import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';
import authReducer, { sessionCleared, sessionUpdated } from './store/authSlice';
import { store } from './store/store';

describe('MediCare app', () => {
  beforeEach(() => {
    localStorage.removeItem('medicare-session');
  });

  it('renders the public homepage', () => {
    window.history.pushState({}, '', '/');
    render(<Provider store={store}><App /></Provider>);
    expect(screen.getByText(/Better Care/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book Appointment/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next doctors/i })).toBeInTheDocument();
  });

  it('renders the login form', () => {
    window.history.pushState({}, '', '/login');
    render(<Provider store={store}><App /></Provider>);
    expect(screen.getByRole('heading', { name: /Sign in to MediCare/i })).toBeInTheDocument();
  });

  it('expands FAQ answers when selected', () => {
    window.history.pushState({}, '', '/');
    render(<Provider store={store}><App /></Provider>);
    fireEvent.click(screen.getByRole('button', { name: /Can I cancel or reschedule/i }));
    expect(screen.getByText(/contact support for changes/i)).toBeInTheDocument();
  });

  it('updates and clears the Redux authentication state', () => {
    const session = { token: 'test-token', user: { name: 'Test Patient' } };
    const authenticated = authReducer({ session: null }, sessionUpdated(session));
    expect(authenticated.session).toEqual(session);
    expect(authReducer(authenticated, sessionCleared()).session).toBeNull();
  });
});
