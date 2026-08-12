import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { render, screen } from '@testing-library/react';
import React from 'react';
import ErrorBoundary from '../ErrorBoundary';

jest.mock('../../context/ThemeContext', () => ({
  useTheme: () => ({
    theme: {
      background: 'bg-slate-900',
      textPrimary: 'text-white',
      textSecondary: 'text-slate-300',
      buttonPrimary: 'btn-primary',
      buttonSecondary: 'btn-secondary',
      cardBackground: 'card'
    }
  })
}));

const Thrower = ({ shouldThrow }) => {
  if (shouldThrow) throw new Error('Test error');
  return <div data-testid="ok-child">OK</div>;
};

describe('ErrorBoundary', () => {
  let consoleError;
  let consoleWarn;

  beforeEach(() => {
    consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
    consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleError.mockRestore();
    consoleWarn.mockRestore();
  });

  test('renders children when no error is thrown', () => {
    render(<ErrorBoundary><Thrower shouldThrow={false} /></ErrorBoundary>);
    expect(screen.getByTestId('ok-child')).toBeInTheDocument();
  });

  test('renders fallback UI when a child throws', () => {
    render(<ErrorBoundary><Thrower shouldThrow={true} /></ErrorBoundary>);
    expect(screen.getByRole('alert')).toBeInTheDocument();
    expect(screen.getByText(/Something unexpected happened/i)).toBeInTheDocument();
  });

  test('shows Try Another Quote button on retryable errors', () => {
    render(<ErrorBoundary><Thrower shouldThrow={true} /></ErrorBoundary>);
    expect(screen.getByRole('button', { name: /Try Another Quote/i })).toBeInTheDocument();
  });
});
