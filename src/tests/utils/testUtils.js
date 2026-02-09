import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { render as FramerRender } from 'framer-motion';
import userEvent from '@testing-library/user-event';

// Custom render function with providers
const AllTheProviders = ({ children }) => {
  return <>{children}</>;
};

const customRender = (ui, options = {}) =>
  render(ui, { wrapper: AllTheProviders, ...options });

// Mock data generators
export const createMockQuote = (overrides = {}) => ({
  id: 'test-quote-1',
  quote: 'Test quote content',
  author: 'Test Author',
  interpretation: 'Test interpretation',
  usage: 'Test usage suggestion',
  ...overrides,
});

export const createMockFavorites = (count = 3) => {
  return Array.from({ length: count }, (_, index) => ({
    id: `favorite-${index + 1}`,
    quote: `Favorite quote ${index + 1}`,
    author: `Author ${index + 1}`,
    interpretation: `Interpretation ${index + 1}`,
    usage: `Usage ${index + 1}`,
    savedAt: new Date(Date.now() - index * 1000 * 60 * 60).toISOString(),
  }));
};

// Async test utilities
export const waitForAsync = (ms = 0) => new Promise(resolve => setTimeout(resolve, ms));

export const flushPromises = () => new Promise(resolve => setImmediate(resolve));

// Mock API responses
export const createMockApiResponse = (overrides = {}) => ({
  _id: 'api-quote-1',
  content: 'API quote content',
  author: 'API Author',
  ...overrides,
});

// LocalStorage test helpers
export const mockLocalStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};

// Clipboard test helpers
export const mockClipboard = {
  writeText: jest.fn(() => Promise.resolve()),
  readText: jest.fn(() => Promise.resolve('')),
};

// Web Share API test helpers
export const mockWebShare = {
  share: jest.fn(() => Promise.resolve()),
};

// Test user event setup
export const setupUserEvent = () => userEvent.setup();

// Component test helpers
export const renderWithUser = (ui, options = {}) => {
  const user = setupUserEvent();
  return {
    user,
    ...customRender(ui, options),
  };
};

// Animation test helpers
export const mockAnimations = () => {
  // Mock Framer Motion animations
  jest.mock('framer-motion', () => ({
    motion: {
      div: ({ children, ...props }) => <div {...props}>{children}</div>,
      span: ({ children, ...props }) => <span {...props}>{children}</span>,
      button: ({ children, ...props }) => <button {...props}>{children}</button>,
    },
    AnimatePresence: ({ children }) => <>{children}</>,
  }));
};

// Error boundary test helper
export const throwAsyncError = async (error) => {
  await new Promise((resolve, reject) => {
    setTimeout(() => reject(error), 0);
  });
};

// Re-export testing library utilities
export * from '@testing-library/react';
export { userEvent };

// Export custom render as default
export default customRender;
