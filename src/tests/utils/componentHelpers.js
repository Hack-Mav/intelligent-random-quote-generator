import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// QuoteCard component test helpers
export const getQuoteCardElements = () => {
  return {
    quoteContent: screen.queryByTestId('quote-content'),
    quoteAuthor: screen.queryByTestId('quote-author'),
    interpretation: screen.queryByTestId('quote-interpretation'),
    usage: screen.queryByTestId('quote-usage'),
    newQuoteButton: screen.queryByRole('button', { name: /new quote/i }),
    copyButton: screen.queryByRole('button', { name: /copy/i }),
    shareButton: screen.queryByRole('button', { name: /share/i }),
    favoriteButton: screen.queryByRole('button', { name: /favorite/i }),
    loader: screen.queryByTestId('quote-loader'),
  };
};

// Header component test helpers
export const getHeaderElements = () => {
  return {
    header: screen.queryByRole('banner'),
    title: screen.queryByRole('heading', { name: /quote generator/i }),
    logo: screen.queryByTestId('app-logo'),
  };
};

// Form interaction helpers
export const fillQuoteForm = async (user, content = 'Test quote', author = 'Test author') => {
  const contentInput = screen.getByLabelText(/quote content/i);
  const authorInput = screen.getByLabelText(/author/i);
  
  await user.clear(contentInput);
  await user.type(contentInput, content);
  await user.clear(authorInput);
  await user.type(authorInput, author);
};

// Button interaction helpers
export const clickButton = async (user, buttonNameOrRole) => {
  const button = screen.getByRole('button', { name: buttonNameOrRole }) || 
                 screen.getByRole('button', { name: new RegExp(buttonNameOrRole, 'i') });
  await user.click(button);
};

// Loading state helpers
export const waitForLoadingToComplete = async () => {
  await waitFor(() => {
    expect(screen.queryByTestId('loader')).not.toBeInTheDocument();
  });
};

// Toast notification helpers
export const waitForToast = async (message) => {
  await waitFor(() => {
    expect(screen.getByText(message)).toBeInTheDocument();
  });
};

// Favorites list helpers
export const getFavoritesListElements = () => {
  return {
    favoritesList: screen.queryByTestId('favorites-list'),
    favoriteItems: screen.queryAllByTestId('favorite-item'),
    emptyState: screen.queryByTestId('favorites-empty'),
    backButton: screen.queryByRole('button', { name: /back/i }),
  };
};

// Service mocking helpers
export const mockQuoteService = (quoteData) => {
  return {
    fetchRandomQuote: jest.fn().mockResolvedValue(quoteData),
    getFallbackQuote: jest.fn().mockResolvedValue(quoteData),
  };
};

export const mockInterpretationEngine = (interpretationData) => {
  return {
    interpret: jest.fn().mockReturnValue(interpretationData),
  };
};

export const mockUsageEngine = (usageData) => {
  return {
    suggest: jest.fn().mockReturnValue(usageData),
  };
};

export const mockStorageService = (favoritesData = []) => {
  return {
    getFavorites: jest.fn().mockResolvedValue(favoritesData),
    addFavorite: jest.fn().mockResolvedValue(true),
    removeFavorite: jest.fn().mockResolvedValue(true),
    isFavorite: jest.fn().mockReturnValue(false),
  };
};

// Error state helpers
export const simulateError = (errorType = 'network') => {
  const errors = {
    network: new Error('Network error'),
    api: new Error('API request failed'),
    storage: new Error('Storage error'),
  };
  return errors[errorType] || errors.network;
};

// Accessibility helpers
export const checkAccessibility = (container) => {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  return focusableElements.length;
};

// Responsive design helpers
export const resizeScreen = (width, height) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  });
};

// Performance test helpers
export const measureRenderTime = async (renderFn) => {
  const start = performance.now();
  await renderFn();
  const end = performance.now();
  return end - start;
};
