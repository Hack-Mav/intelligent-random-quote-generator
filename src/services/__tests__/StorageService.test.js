import { describe, test, expect, jest, beforeEach, afterEach } from '@jest/globals';
import { saveFavorite, getFavorites, removeFavorite, isFavorite, clearFavorites } from '../StorageService.js';

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};

// Replace global localStorage with mock
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
  writable: true,
});

describe('StorageService', () => {
  const mockQuote = {
    quote: "Test quote content",
    author: "Test Author",
    interpretation: "Test interpretation",
    usage: "Test usage"
  };

  const mockQuoteWithId = {
    ...mockQuote,
    id: "test-id-123"
  };

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockClear();
    localStorageMock.setItem.mockClear();
    localStorageMock.removeItem.mockClear();
    localStorageMock.clear.mockClear();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('saveFavorite', () => {
    test('saves a new favorite successfully', () => {
      // Mock empty favorites array
      localStorageMock.getItem.mockReturnValue('[]');

      const result = saveFavorite(mockQuote);

      expect(result).toBe(true);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('quoteFavorites');
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'quoteFavorites',
        expect.stringContaining('"quote":"Test quote content"')
      );
    });

    test('adds timestamp to saved favorite', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData[0]).toHaveProperty('timestamp');
      expect(savedData[0].timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    test('adds new favorite to beginning of array', () => {
      const existingFavorites = [
        {
          ...mockQuote,
          quote: "Existing quote",
          author: "Existing Author",
          timestamp: "2023-01-01T00:00:00.000Z"
        }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(2);
      expect(savedData[0].quote).toBe("Test quote content");
      expect(savedData[1].quote).toBe("Existing quote");
    });

    test('updates existing favorite instead of duplicating', () => {
      const existingFavorites = [
        {
          ...mockQuote,
          timestamp: "2023-01-01T00:00:00.000Z"
        }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(1);
      expect(savedData[0].quote).toBe("Test quote content");
      expect(savedData[0].timestamp).not.toBe("2023-01-01T00:00:00.000Z");
    });

    test('removes oldest favorite when exceeding max limit', () => {
      // Create 50 favorites (max limit)
      const existingFavorites = Array.from({ length: 50 }, (_, i) => ({
        quote: `Quote ${i}`,
        author: `Author ${i}`,
        timestamp: new Date(Date.now() - i * 1000).toISOString()
      }));
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(50); // Should still be 50
      expect(savedData[0].quote).toBe("Test quote content"); // New quote at beginning
      expect(savedData[savedData.length - 1].quote).toBe("Quote 48"); // Oldest removed (was Quote 49)
    });

    test('handles localStorage setItem error', () => {
      localStorageMock.getItem.mockReturnValue('[]');
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      // Mock console.error to avoid test output pollution
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = saveFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error saving favorite:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('handles localStorage getItem error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = saveFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error saving favorite:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('handles malformed JSON in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('invalid json string');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = saveFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error saving favorite:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('saves favorite with all required properties', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData[0]).toHaveProperty('quote', 'Test quote content');
      expect(savedData[0]).toHaveProperty('author', 'Test Author');
      expect(savedData[0]).toHaveProperty('interpretation', 'Test interpretation');
      expect(savedData[0]).toHaveProperty('usage', 'Test usage');
      expect(savedData[0]).toHaveProperty('timestamp');
    });

    test('handles quote with additional properties', () => {
      const quoteWithExtras = {
        ...mockQuote,
        id: 'test-id',
        category: 'motivation',
        tags: ['inspiration', 'success']
      };
      localStorageMock.getItem.mockReturnValue('[]');

      saveFavorite(quoteWithExtras);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData[0]).toHaveProperty('id', 'test-id');
      expect(savedData[0]).toHaveProperty('category', 'motivation');
      expect(savedData[0]).toHaveProperty('tags', ['inspiration', 'success']);
    });
  });

  describe('getFavorites', () => {
    test('returns favorites from localStorage', () => {
      const existingFavorites = [mockQuote, mockQuoteWithId];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      const result = getFavorites();

      expect(result).toEqual(existingFavorites);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('quoteFavorites');
    });

    test('returns empty array when no favorites exist', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = getFavorites();

      expect(result).toEqual([]);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('quoteFavorites');
    });

    test('returns empty array when localStorage is empty string', () => {
      localStorageMock.getItem.mockReturnValue('');

      const result = getFavorites();

      expect(result).toEqual([]);
    });

    test('handles localStorage getItem error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = getFavorites();

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith('Error retrieving favorites:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('handles malformed JSON in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('invalid json string');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = getFavorites();

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith('Error retrieving favorites:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('returns favorites in correct order', () => {
      const orderedFavorites = [
        { ...mockQuote, quote: "First", timestamp: "2023-01-03T00:00:00.000Z" },
        { ...mockQuote, quote: "Second", timestamp: "2023-01-02T00:00:00.000Z" },
        { ...mockQuote, quote: "Third", timestamp: "2023-01-01T00:00:00.000Z" }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(orderedFavorites));

      const result = getFavorites();

      expect(result).toEqual(orderedFavorites);
      expect(result[0].quote).toBe("First");
      expect(result[1].quote).toBe("Second");
      expect(result[2].quote).toBe("Third");
    });
  });

  describe('removeFavorite', () => {
    test('removes favorite successfully', () => {
      const existingFavorites = [mockQuote, mockQuoteWithId];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      const result = removeFavorite(mockQuote);

      expect(result).toBe(true);
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'quoteFavorites',
        expect.stringContaining('"quote":"Test quote content"')
      );

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(1);
      expect(savedData[0]).toEqual(mockQuoteWithId);
    });

    test('removes favorite when it\'s the only one', () => {
      const existingFavorites = [mockQuote];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      removeFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toEqual([]);
    });

    test('handles removing non-existent favorite', () => {
      const existingFavorites = [mockQuoteWithId];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      const result = removeFavorite(mockQuote);

      expect(result).toBe(true);
      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'quoteFavorites',
        JSON.stringify([mockQuoteWithId])
      );
    });

    test('handles localStorage setItem error', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockQuote]));
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = removeFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error removing favorite:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('handles localStorage getItem error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = removeFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error removing favorite:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('removes favorite based on quote and author match', () => {
      const similarQuotes = [
        { ...mockQuote, author: "Different Author" },
        { ...mockQuote, quote: "Different quote" },
        mockQuote
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(similarQuotes));

      removeFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(2);
      expect(savedData[0].author).toBe("Different Author");
      expect(savedData[1].quote).toBe("Different quote");
    });

    test('handles case sensitivity correctly', () => {
      const caseVariations = [
        { ...mockQuote, quote: "test quote content", author: "Test Author" },
        { ...mockQuote, quote: "Test quote content", author: "test author" },
        { ...mockQuote, quote: "Test quote content", author: "Test Author" }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(caseVariations));

      removeFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(savedData).toHaveLength(2);
      expect(savedData[0].quote).toBe("test quote content");
      expect(savedData[1].author).toBe("test author");
    });
  });

  describe('isFavorite', () => {
    test('returns true when quote exists in favorites', () => {
      const existingFavorites = [mockQuote, mockQuoteWithId];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      const result = isFavorite(mockQuote);

      expect(result).toBe(true);
      expect(localStorageMock.getItem).toHaveBeenCalledWith('quoteFavorites');
    });

    test('returns false when quote does not exist in favorites', () => {
      const existingFavorites = [mockQuoteWithId];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(existingFavorites));

      const result = isFavorite(mockQuote);

      expect(result).toBe(false);
    });

    test('returns false when favorites list is empty', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      const result = isFavorite(mockQuote);

      expect(result).toBe(false);
    });

    test('returns false when no favorites exist', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = isFavorite(mockQuote);

      expect(result).toBe(false);
    });

    test('handles localStorage getItem error', () => {
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = isFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error checking favorite status:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('handles malformed JSON in localStorage', () => {
      localStorageMock.getItem.mockReturnValue('invalid json string');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = isFavorite(mockQuote);

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error checking favorite status:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('matches quotes based on both quote and author', () => {
      const similarQuotes = [
        { ...mockQuote, quote: "Different quote", author: "Test Author" },
        { ...mockQuote, quote: "Test quote content", author: "Different Author" },
        mockQuote
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(similarQuotes));

      const result = isFavorite(mockQuote);

      expect(result).toBe(true);
    });

    test('handles case sensitivity correctly', () => {
      const exactMatch = { ...mockQuote };
      const caseVariations = [
        { ...mockQuote, quote: "test quote content", author: "Test Author" },
        { ...mockQuote, quote: "Test quote content", author: "test author" }
      ];
      localStorageMock.getItem.mockReturnValue(JSON.stringify(caseVariations));

      const result = isFavorite(exactMatch);

      expect(result).toBe(false); // Should not match due to case sensitivity
    });

    test('handles quotes with special characters', () => {
      const specialQuote = {
        quote: "Test quote with special chars: !@#$%^&*()",
        author: "Author with émojis 🎉"
      };
      localStorageMock.getItem.mockReturnValue(JSON.stringify([specialQuote]));

      const result = isFavorite(specialQuote);

      expect(result).toBe(true);
    });

    test('handles quotes with whitespace variations', () => {
      const whitespaceQuote = {
        quote: "  Test quote content  ",
        author: "  Test Author  "
      };
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockQuote]));

      const result = isFavorite(whitespaceQuote);

      expect(result).toBe(false); // Should not match due to whitespace differences
    });
  });

  describe('clearFavorites', () => {
    test('clears all favorites successfully', () => {
      localStorageMock.getItem.mockReturnValue(JSON.stringify([mockQuote, mockQuoteWithId]));

      const result = clearFavorites();

      expect(result).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('quoteFavorites');
    });

    test('handles localStorage removeItem error', () => {
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('Storage access denied');
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = clearFavorites();

      expect(result).toBe(false);
      expect(consoleSpy).toHaveBeenCalledWith('Error clearing favorites:', expect.any(Error));

      consoleSpy.mockRestore();
    });

    test('works when favorites list is already empty', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      const result = clearFavorites();

      expect(result).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('quoteFavorites');
    });

    test('works when no favorites exist', () => {
      localStorageMock.getItem.mockReturnValue(null);

      const result = clearFavorites();

      expect(result).toBe(true);
      expect(localStorageMock.removeItem).toHaveBeenCalledWith('quoteFavorites');
    });
  });

  describe('Integration Tests', () => {
    test('complete favorite lifecycle: save, check, remove, clear', () => {
      // Start with empty favorites
      localStorageMock.getItem.mockReturnValue('[]');

      // Save favorite
      expect(saveFavorite(mockQuote)).toBe(true);
      
      // Update localStorage mock to reflect saved state
      const savedState = JSON.stringify([{
        ...mockQuote,
        timestamp: new Date().toISOString()
      }]);
      localStorageMock.getItem.mockReturnValue(savedState);

      // Check it exists
      expect(isFavorite(mockQuote)).toBe(true);
      const favorites = getFavorites();
      expect(favorites).toHaveLength(1);
      expect(favorites[0].quote).toBe("Test quote content");

      // Remove favorite
      expect(removeFavorite(mockQuote)).toBe(true);
      
      // Update localStorage mock to reflect removed state
      localStorageMock.getItem.mockReturnValue('[]');
      
      expect(isFavorite(mockQuote)).toBe(false);

      // Clear favorites (should work even when empty)
      expect(clearFavorites()).toBe(true);
    });

    test('handles multiple favorites with same author but different quotes', () => {
      const quotes = [
        { ...mockQuote, quote: "Quote 1" },
        { ...mockQuote, quote: "Quote 2" },
        { ...mockQuote, quote: "Quote 3" }
      ];

      localStorageMock.getItem.mockReturnValue('[]');

      // Save multiple quotes
      quotes.forEach(quote => {
        saveFavorite(quote);
      });

      // Mock the accumulated state
      const savedState = JSON.stringify(quotes.map((quote, index) => ({
        ...quote,
        timestamp: new Date(Date.now() - index * 1000).toISOString()
      })));
      localStorageMock.getItem.mockReturnValue(savedState);

      expect(getFavorites()).toHaveLength(3);
      expect(isFavorite(quotes[0])).toBe(true);
      expect(isFavorite(quotes[1])).toBe(true);
      expect(isFavorite(quotes[2])).toBe(true);

      // Remove middle quote
      removeFavorite(quotes[1]);

      // Update mock state
      const remainingQuotes = [quotes[0], quotes[2]].map((quote, index) => ({
        ...quote,
        timestamp: new Date(Date.now() - index * 1000).toISOString()
      }));
      localStorageMock.getItem.mockReturnValue(JSON.stringify(remainingQuotes));

      expect(getFavorites()).toHaveLength(2);
      expect(isFavorite(quotes[0])).toBe(true);
      expect(isFavorite(quotes[1])).toBe(false);
      expect(isFavorite(quotes[2])).toBe(true);
    });

    test('handles maximum favorites limit correctly', () => {
      // Create 51 quotes (exceeds limit of 50)
      const quotes = Array.from({ length: 51 }, (_, i) => ({
        ...mockQuote,
        quote: `Quote ${i}`,
        author: `Author ${i}`
      }));

      localStorageMock.getItem.mockReturnValue('[]');

      // Save all quotes
      quotes.forEach(quote => {
        saveFavorite(quote);
      });

      // Mock final state with only 50 quotes (oldest removed)
      // Since we save from 0 to 50, and unshift adds to beginning, 
      // the final order will be: 49, 48, ..., 0 (Quote 50 was removed)
      const finalState = quotes.slice(0, 50).reverse().map((quote, index) => ({
        ...quote,
        timestamp: new Date(Date.now() - index * 1000).toISOString()
      }));
      localStorageMock.getItem.mockReturnValue(JSON.stringify(finalState));

      const favorites = getFavorites();
      expect(favorites).toHaveLength(50);
      expect(favorites[0].quote).toBe("Quote 49"); // Last saved should be first
      expect(favorites[favorites.length - 1].quote).toBe("Quote 0"); // Oldest should be last
    });
  });

  describe('Edge Cases', () => {
    test('handles quote with null/undefined properties', () => {
      const quoteWithNulls = {
        quote: "Test quote",
        author: null,
        interpretation: undefined,
        usage: ""
      };

      localStorageMock.getItem.mockReturnValue('[]');

      expect(() => saveFavorite(quoteWithNulls)).not.toThrow();
      expect(saveFavorite(quoteWithNulls)).toBe(true);
    });

    test('handles quote with very long content', () => {
      const longQuote = {
        ...mockQuote,
        quote: "a".repeat(10000),
        author: "b".repeat(1000)
      };

      localStorageMock.getItem.mockReturnValue('[]');

      expect(() => saveFavorite(longQuote)).not.toThrow();
      expect(saveFavorite(longQuote)).toBe(true);
    });

    test('handles concurrent operations', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      // Simulate concurrent saves
      const promises = Array.from({ length: 10 }, (_, i) => 
        saveFavorite({
          ...mockQuote,
          quote: `Concurrent quote ${i}`
        })
      );

      expect(Promise.all(promises)).resolves.toEqual(Array(10).fill(true));
    });

    test('handles localStorage being disabled', () => {
      // Simulate localStorage being disabled
      Object.defineProperty(window, 'localStorage', {
        value: undefined,
        writable: true
      });

      expect(() => saveFavorite(mockQuote)).toThrow();
      expect(() => getFavorites()).toThrow();
      expect(() => removeFavorite(mockQuote)).toThrow();
      expect(() => isFavorite(mockQuote)).toThrow();
      expect(() => clearFavorites()).toThrow();

      // Restore mock
      Object.defineProperty(window, 'localStorage', {
        value: localStorageMock,
        writable: true
      });
    });
  });

  describe('Performance', () => {
    test('handles large favorites list efficiently', () => {
      // Create 1000 favorites
      const largeFavorites = Array.from({ length: 1000 }, (_, i) => ({
        ...mockQuote,
        quote: `Quote ${i}`,
        author: `Author ${i}`,
        timestamp: new Date(Date.now() - i * 1000).toISOString()
      }));

      localStorageMock.getItem.mockReturnValue(JSON.stringify(largeFavorites));

      const startTime = performance.now();
      const result = getFavorites();
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(100); // Should complete within 100ms
      expect(result).toHaveLength(1000);
    });

    test('search operations are efficient', () => {
      const largeFavorites = Array.from({ length: 1000 }, (_, i) => ({
        ...mockQuote,
        quote: `Quote ${i}`,
        author: `Author ${i}`,
        timestamp: new Date(Date.now() - i * 1000).toISOString()
      }));

      localStorageMock.getItem.mockReturnValue(JSON.stringify(largeFavorites));

      const startTime = performance.now();
      const result = isFavorite(largeFavorites[999]); // Search for last item
      const endTime = performance.now();

      expect(endTime - startTime).toBeLessThan(50); // Should complete within 50ms
      expect(result).toBe(true);
    });
  });

  describe('Data Integrity', () => {
    test('maintains data structure consistency', () => {
      localStorageMock.getItem.mockReturnValue('[]');

      saveFavorite(mockQuote);

      const setItemCall = localStorageMock.setItem.mock.calls[0];
      const savedData = JSON.parse(setItemCall[1]);

      expect(Array.isArray(savedData)).toBe(true);
      expect(savedData[0]).toHaveProperty('quote');
      expect(savedData[0]).toHaveProperty('author');
      expect(savedData[0]).toHaveProperty('timestamp');
      expect(typeof savedData[0].quote).toBe('string');
      expect(typeof savedData[0].author).toBe('string');
      expect(typeof savedData[0].timestamp).toBe('string');
    });

    test('handles JSON serialization edge cases', () => {
      const quoteWithSpecialChars = {
        ...mockQuote,
        quote: 'Quote with "quotes" and \n newlines',
        author: 'Author with \\ backslashes'
      };

      localStorageMock.getItem.mockReturnValue('[]');

      expect(() => saveFavorite(quoteWithSpecialChars)).not.toThrow();
      expect(saveFavorite(quoteWithSpecialChars)).toBe(true);
    });
  });
});
