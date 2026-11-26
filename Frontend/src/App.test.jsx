import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('MediCare app', () => {
  it('renders the public homepage', () => {
    window.history.pushState({}, '', '/');
    render(<App />);
    expect(screen.getByText(/Better Care/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Book Appointment/i })).toBeInTheDocument();
  });

  it('renders the login form', () => {
    window.history.pushState({}, '', '/login');
    render(<App />);
    expect(screen.getByRole('heading', { name: /Sign in to MediCare/i })).toBeInTheDocument();
  });
});
