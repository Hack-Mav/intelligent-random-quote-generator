import { describe, test, expect } from '@jest/globals';
import { selectRandomQuote } from '../selectRandomQuote';

describe('selectRandomQuote', () => {
  const quotes = [
    { quote: 'A', author: '1' },
    { quote: 'B', author: '2' },
    { quote: 'C', author: '3' }
  ];

  test('returns a quote from the provided array', () => {
    const result = selectRandomQuote(quotes);
    expect(quotes).toContainEqual(result);
  });

  test('returns the default Steve Jobs quote for an empty array', () => {
    const result = selectRandomQuote([]);
    expect(result).toEqual({
      quote: 'The only way to do great work is to love what you do.',
      author: 'Steve Jobs'
    });
  });

  test('returns the default quote for null/undefined input', () => {
    expect(selectRandomQuote(null)).toHaveProperty('author', 'Steve Jobs');
    expect(selectRandomQuote(undefined)).toHaveProperty('author', 'Steve Jobs');
  });
});
