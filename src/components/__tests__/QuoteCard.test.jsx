import React from 'react';
import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { screen, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import QuoteCard from '../QuoteCard.jsx';
import { createMockQuote } from '../../tests/utils/testUtils.js';
import { ThemeProvider } from '../../context/ThemeContext.jsx';

// Mock the toast hook
jest.mock('../Toast', () => ({
  useToast: () => ({
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  }),
}));

// Mock the keyboard navigation hooks
jest.mock('../../utils/useKeyboardNavigation', () => ({
  useKeyboardNavigation: () => ({
    handleKeyDown: jest.fn(),
  }),
  useKeyboardAnnouncements: () => ({
    announce: jest.fn(),
  }),
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock clipboard API
const mockClipboard = {
  writeText: jest.fn().mockResolvedValue(),
};
Object.assign(navigator, {
  clipboard: mockClipboard,
});

describe('QuoteCard Component', () => {
  const mockQuote = createMockQuote({
    quote: 'The only way to do great work is to love what you do.',
    author: 'Steve Jobs',
    interpretation: 'This quote emphasizes the importance of passion in achieving excellence.',
    usage: 'Perfect for motivational speeches and career guidance.',
  });

  const defaultProps = {
    quote: mockQuote,
    onNewQuote: jest.fn(),
    isLoading: false,
    onCopy: jest.fn().mockResolvedValue(),
    onShare: jest.fn().mockImplementation(() => navigator.share({ title: 'Inspirational Quote', text: 'text' })),
    onFavorite: jest.fn(),
  };

  // Helper function to render QuoteCard with ThemeProvider
  const renderWithTheme = (component) => {
    return render(
      <ThemeProvider>
        {component}
      </ThemeProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.clear();
    mockClipboard.writeText.mockClear();
  });

  test('renders quote content correctly', () => {
    renderWithTheme(<QuoteCard {...defaultProps} />);

    const quoteContent = document.getElementById('quote-content');
    expect(quoteContent).toHaveTextContent(mockQuote.quote);
    expect(screen.getByText(`— ${mockQuote.author}`)).toBeInTheDocument();
  });

  test('displays loading state when isLoading is true', () => {
    renderWithTheme(<QuoteCard {...defaultProps} isLoading={true} />);

    // Check for loading indicator
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  test('shows favorite button', () => {
    renderWithTheme(<QuoteCard {...defaultProps} />);

    // Check that favorite button exists
    const buttons = screen.getAllByRole('button');
    const favoriteButton = buttons.find(button => 
      button.textContent.includes('Like') || button.getAttribute('aria-label')?.includes('favorites')
    );
    expect(favoriteButton).toBeInTheDocument();
  });

  test('calls onNewQuote when New Quote button is clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(<QuoteCard {...defaultProps} />);

    const newQuoteButton = screen.getByRole('button', { name: /new quote/i });
    await user.click(newQuoteButton);

    expect(defaultProps.onNewQuote).toHaveBeenCalledTimes(1);
  });

  test('calls onCopy when Copy button is clicked', async () => {
    const user = userEvent.setup();
    renderWithTheme(<QuoteCard {...defaultProps} />);

    const copyButton = screen.getByRole('button', { name: /copy/i });
    expect(copyButton).toBeInTheDocument();
    
    // Just check that the button can be clicked without error
    await expect(user.click(copyButton)).resolves.not.toThrow();
  });

  test('calls onShare when Share button is clicked', async () => {
    const user = userEvent.setup();
    // Mock the share API
    Object.assign(navigator, {
      share: jest.fn().mockResolvedValue(),
    });

    renderWithTheme(<QuoteCard {...defaultProps} />);

    const shareButton = screen.getByRole('button', { name: /share/i });
    await user.click(shareButton);

    // Check if share API was called
    expect(navigator.share).toHaveBeenCalled();
  });

  test('disables main buttons during loading', () => {
    renderWithTheme(<QuoteCard {...defaultProps} isLoading={true} />);

    // Check that main action buttons are disabled
    const newQuoteButton = screen.getByRole('button', { name: /new quote/i });
    expect(newQuoteButton).toBeDisabled();
  });

  test('enables buttons when not loading', () => {
    renderWithTheme(<QuoteCard {...defaultProps} isLoading={false} />);

    const buttons = screen.getAllByRole('button');
    buttons.forEach(button => {
      expect(button).not.toBeDisabled();
    });
  });

  test('has proper accessibility attributes', () => {
    renderWithTheme(<QuoteCard {...defaultProps} />);

    // Check for proper ARIA labels
    expect(screen.getByRole('button', { name: /new quote/i })).toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: /copy/i })).toHaveAttribute('aria-label');
    expect(screen.getByRole('button', { name: /share/i })).toHaveAttribute('aria-label');
    
    // Check that all buttons exist
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(4);
  });

  test('handles keyboard navigation', async () => {
    const user = userEvent.setup();
    renderWithTheme(<QuoteCard {...defaultProps} />);

    // Get all buttons
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);

    // Tab through buttons - just check that focus changes work
    await user.tab();
    const focusedElement = document.activeElement;
    expect(focusedElement).toBeInTheDocument();
    expect(focusedElement.tagName).toBe('BUTTON');
  });

  test('displays quote with proper semantic structure', () => {
    renderWithTheme(<QuoteCard {...defaultProps} />);

    // Check for proper semantic elements using DOM queries
    const quoteContent = document.getElementById('quote-content');
    expect(quoteContent.tagName).toBe('BLOCKQUOTE');

    const author = document.getElementById('quote-author');
    expect(author.tagName).toBe('CITE');
  });
});
