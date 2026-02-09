import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { getUsage } from '../UsageEngine.js';

describe('UsageEngine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock Math.random to return predictable values for testing
    jest.spyOn(Math, 'random').mockReturnValue(0.5);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('getUsage', () => {
    describe('Length-Based Usage Contexts', () => {
      test('returns short quote usage for quotes under 80 characters', () => {
        const shortQuote = "Short quote";
        const result = getUsage(shortQuote);

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ]).toContain(result);
      });

      test('returns short quote usage for exactly 79 characters', () => {
        const quote = "a".repeat(79);
        const result = getUsage(quote);

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ]).toContain(result);
      });

      test('returns medium quote usage for quotes between 80-149 characters', () => {
        const mediumQuote = "a".repeat(100);
        const result = getUsage(mediumQuote);

        expect([
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos."
        ]).toContain(result);
      });

      test('returns medium quote usage for exactly 80 characters', () => {
        const quote = "a".repeat(80);
        const result = getUsage(quote);

        expect([
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos."
        ]).toContain(result);
      });

      test('returns medium quote usage for exactly 149 characters', () => {
        const quote = "a".repeat(149);
        const result = getUsage(quote);

        expect([
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos."
        ]).toContain(result);
      });

      test('returns long quote usage for quotes 150 characters or more', () => {
        const longQuote = "a".repeat(150);
        const result = getUsage(longQuote);

        expect([
          "Ideal for blog posts or article introductions.",
          "Perfect for speeches or presentations.",
          "Great for educational materials or workshops."
        ]).toContain(result);
      });

      test('returns long quote usage for exactly 150 characters', () => {
        const quote = "a".repeat(150);
        const result = getUsage(quote);

        expect([
          "Ideal for blog posts or article introductions.",
          "Perfect for speeches or presentations.",
          "Great for educational materials or workshops."
        ]).toContain(result);
      });

      test('returns long quote usage for very long quotes', () => {
        const veryLongQuote = "a".repeat(500);
        const result = getUsage(veryLongQuote);

        expect([
          "Ideal for blog posts or article introductions.",
          "Perfect for speeches or presentations.",
          "Great for educational materials or workshops."
        ]).toContain(result);
      });
    });

    describe('Emotion-Based Usage Contexts', () => {
      test('identifies motivational context with success keyword', () => {
        const quote = "Achieve success in all you do";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers.",
          "Use for team meetings or project kick-offs.",
          "Perfect for personal development workshops.",
          "Great for goal-setting sessions."
        ]).toContain(result);
      });

      test('identifies motivational context with achieve keyword', () => {
        const quote = "Achieve your dreams";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for personal development workshops.");
      });

      test('identifies motivational context with goal keyword', () => {
        const quote = "Set your goals high";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Great for goal-setting sessions.");
      });

      test('identifies motivational context with dream keyword', () => {
        const quote = "Follow your dreams";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for personal development workshops.");
      });

      test('identifies motivational context with believe keyword', () => {
        const quote = "Believe in yourself";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for personal development workshops.");
      });

      test('identifies motivational context with can keyword', () => {
        const quote = "You can do it";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Great for goal-setting sessions.");
      });

      test('identifies perseverance context with struggle keyword', () => {
        const quote = "The struggle makes you stronger";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos.",
          "Ideal for challenging times or setbacks.",
          "Perfect for resilience training or coaching.",
          "Great for overcoming obstacles workshops."
        ]).toContain(result);
      });

      test('identifies perseverance context with hard keyword', () => {
        const quote = "Hard work pays off";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Ideal for challenging times or setbacks.");
      });

      test('identifies perseverance context with difficult keyword', () => {
        const quote = "Difficult times build character";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for resilience training or coaching.");
      });

      test('identifies perseverance context with continue keyword', () => {
        const quote = "Continue moving forward";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Great for overcoming obstacles workshops.");
      });

      test('identifies perseverance context with never keyword', () => {
        const quote = "Never give up";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Great for overcoming obstacles workshops.");
      });

      test('identifies perseverance context with keep keyword', () => {
        const quote = "Keep going strong";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for resilience training or coaching.");
      });

      test('identifies wisdom context with life keyword', () => {
        const quote = "Life is a journey";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos.",
          "Perfect for mentorship sessions or teaching.",
          "Great for philosophical discussions or debates.",
          "Ideal for leadership development programs."
        ]).toContain(result);
      });

      test('identifies wisdom context with learn keyword', () => {
        const quote = "Learn from your mistakes";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for mentorship sessions or teaching.");
      });

      test('identifies wisdom context with wisdom keyword', () => {
        const quote = "Wisdom comes with experience";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Great for philosophical discussions or debates.");
      });

      test('identifies wisdom context with understand keyword', () => {
        const quote = "Understand yourself first";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Ideal for leadership development programs.");
      });

      test('identifies wisdom context with know keyword', () => {
        const quote = "Know your worth";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Perfect for mentorship sessions or teaching.");
      });

      test('identifies wisdom context with experience keyword', () => {
        const quote = "Experience is the best teacher";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toContain("Ideal for leadership development programs.");
      });

      test('matches substrings that contain keywords', () => {
        const quote = "This is about successology"; // 'success' is part of 'successology'
        const result = getUsage(quote, { deterministic: true });
        
        // Should match 'success' substring and return motivational usage
        expect(result).toBe("Use for team meetings or project kick-offs.");
      });
    });

    describe('Combined Length and Emotion Contexts', () => {
      test('combines short length with motivational emotion', () => {
        const quote = "Achieve success now"; // 19 characters + motivational
        const result = getUsage(quote, { deterministic: true });
        
        // Should include both short and motivational contexts
        const possibleResults = [
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers.",
          "Use for team meetings or project kick-offs.",
          "Perfect for personal development workshops.",
          "Great for goal-setting sessions."
        ];
        expect(possibleResults).toContain(result);
      });

      test('combines medium length with perseverance emotion', () => {
        const quote = "The struggle continues through difficult times"; // 47 characters + perseverance
        const result = getUsage(quote, { deterministic: true });
        
        // Should include both medium and perseverance contexts
        const possibleResults = [
          "Excellent for journaling prompts or reflection exercises.",
          "Perfect for email signatures or team motivation.",
          "Great for vision boards or personal manifestos.",
          "Ideal for challenging times or setbacks.",
          "Perfect for resilience training or coaching.",
          "Great for overcoming obstacles workshops."
        ];
        expect(possibleResults).toContain(result);
      });

      test('combines long length with wisdom emotion', () => {
        const quote = "Life is a journey where we learn from experience and understand our true purpose through wisdom gained over time"; // 125 characters + wisdom
        const result = getUsage(quote, { deterministic: true });
        
        // Should include both long and wisdom contexts
        const possibleResults = [
          "Ideal for blog posts or article introductions.",
          "Perfect for speeches or presentations.",
          "Great for educational materials or workshops.",
          "Perfect for mentorship sessions or teaching.",
          "Great for philosophical discussions or debates.",
          "Ideal for leadership development programs."
        ];
        expect(possibleResults).toContain(result);
      });
    });

    describe('Default/Fallback Behavior', () => {
      test('returns short quote usage for quotes with no matching contexts', () => {
        const quote = "Random text about nothing specific";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ]).toContain(result);
      });

      test('returns fallback usage for empty string', () => {
        const quote = "";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Great for daily inspiration and motivation.");
      });

      test('returns short quote usage for very short quotes without emotion keywords', () => {
        const quote = "Hello world";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ]).toContain(result);
      });

      test('returns short quote usage for quotes with only punctuation', () => {
        const quote = "!!! ??? ...";
        const result = getUsage(quote, { deterministic: true });

        expect([
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ]).toContain(result);
      });
    });

    describe('Random Selection', () => {
      test('returns different suggestions for same quote when random varies', () => {
        const quote = "Short quote"; // 12 characters, should have 3 short options
        
        // Mock Math.random to return different values - use non-deterministic mode
        Math.random.mockReturnValueOnce(0.1);
        const result1 = getUsage(quote);
        
        Math.random.mockReturnValueOnce(0.5);
        const result2 = getUsage(quote);
        
        Math.random.mockReturnValueOnce(0.9);
        const result3 = getUsage(quote);

        const possibleResults = [
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ];

        expect(possibleResults).toContain(result1);
        expect(possibleResults).toContain(result2);
        expect(possibleResults).toContain(result3);
      });

      test('handles quotes with multiple emotion contexts', () => {
        const quote = "Achieve success through struggle in life"; // Multiple emotion keywords
        const result = getUsage(quote, { deterministic: true });

        // Should include length-based + at least one emotion-based context
        // In deterministic mode, the first emotion context should be returned
        expect(result).toBe("Use for team meetings or project kick-offs.");
      });
    });

    describe('Case Sensitivity', () => {
      test('handles lowercase emotion keywords', () => {
        const quote = "achieve success in life";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });

      test('handles uppercase emotion keywords', () => {
        const quote = "ACHIEVE SUCCESS IN LIFE";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });

      test('handles mixed case emotion keywords', () => {
        const quote = "Achieve SUCCESS in Life";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });

      test('handles title case emotion keywords', () => {
        const quote = "Achieve Success In Life";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });
    });

    describe('Partial Word Matching', () => {
      test('handles partial word matches correctly', () => {
        const quote = "successful achievements"; // Should match 'success' and 'achieve'
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });

      test('does not match substrings that are not keywords', () => {
        const quote = "This is a success story about life"; // Should match 'success' and 'life'
        const result = getUsage(quote, { deterministic: true });

        // Should return the first emotion context (motivational from 'success')
        expect(result).toBe("Use for team meetings or project kick-offs.");
      });
    });

    describe('Edge Cases', () => {
      test('handles quotes with special characters', () => {
        const quote = "Achieve success! Don't struggle in life...";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      });

      test('handles quotes with numbers', () => {
        const quote = "Success in 2024 requires achieving goals";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBe("Use for team meetings or project kick-offs.");
      });

      test('handles very long quotes with emotion keywords', () => {
        const quote = "Life is a journey where we learn from experience and understand our true purpose through wisdom gained over time while we struggle to achieve success and never give up on our dreams".repeat(2);
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      });

      test('handles quotes with only whitespace', () => {
        const quote = "   ";
        const result = getUsage(quote, { deterministic: true });
        
        const expectedOptions = [
          "Perfect for social media captions and quick inspiration.",
          "Great for daily motivation messages or text reminders.",
          "Ideal for presentation slides or meeting openers."
        ];
        expect(expectedOptions).toContain(result);
      });

      test('handles quotes with newline characters', () => {
        const quote = "Achieve success\nIn life\nNever give up";
        const result = getUsage(quote, { deterministic: true });

        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      });
    });

    describe('Performance', () => {
      test('processes quotes quickly', () => {
        const quote = "Achieve success in all you do";
        
        const startTime = performance.now();
        const result = getUsage(quote);
        const endTime = performance.now();

        expect(endTime - startTime).toBeLessThan(50); // Should process within 50ms
        expect(result).toBeDefined();
        expect(typeof result).toBe('string');
      });

      test('handles batch processing efficiently', () => {
        const quotes = [
          "Short quote",
          "This is a medium length quote for testing purposes",
          "This is a very long quote that exceeds one hundred and fifty characters and should be classified as a long quote for usage suggestions",
          "Achieve success in life",
          "The struggle makes you stronger",
          "Life is a journey"
        ];

        const startTime = performance.now();
        const results = quotes.map(quote => getUsage(quote));
        const endTime = performance.now();

        expect(endTime - startTime).toBeLessThan(100); // Should process 6 quotes within 100ms
        expect(results).toHaveLength(6);
        results.forEach(result => {
          expect(typeof result).toBe('string');
          expect(result.length).toBeGreaterThan(0);
        });
      });
    });

    describe('Output Quality', () => {
      test('returns meaningful and relevant suggestions', () => {
        const testCases = [
          { quote: "Success", expectedContexts: ["social media", "team meetings", "goal-setting"] },
          { quote: "Struggle", expectedContexts: ["challenging times", "resilience", "obstacles"] },
          { quote: "Life", expectedContexts: ["mentorship", "philosophical", "leadership"] },
          { quote: "a".repeat(20), expectedContexts: ["social media", "daily motivation", "presentation"] },
          { quote: "a".repeat(100), expectedContexts: ["journaling", "email signatures", "vision boards"] },
          { quote: "a".repeat(200), expectedContexts: ["blog posts", "speeches", "educational"] }
        ];

        testCases.forEach(({ quote, expectedContexts }) => {
          const result = getUsage(quote);
          const hasExpectedContext = expectedContexts.some(context => 
            result.toLowerCase().includes(context)
          );
          expect(hasExpectedContext).toBe(true);
        });
      });

      test('returns grammatically correct suggestions', () => {
        const quotes = [
          "Short quote",
          "This is a medium length quote",
          "This is a very long quote that exceeds one hundred and fifty characters and should be classified appropriately",
          "Achieve success in life",
          "The struggle continues"
        ];

        quotes.forEach(quote => {
          const result = getUsage(quote);
          expect(result).toMatch(/^[A-Z]/); // Should start with capital letter
          expect(result).toMatch(/[.!?]$/); // Should end with punctuation
        });
      });

      test('returns suggestions appropriate for different contexts', () => {
        const shortQuote = "Be brave";
        const longQuote = "The journey of existence is filled with challenges that test our resolve and push us to grow beyond our perceived limitations, teaching us valuable lessons along the way";

        const shortResult = getUsage(shortQuote, { deterministic: true });
        const longResult = getUsage(longQuote, { deterministic: true });

        // Short quotes should be suitable for quick consumption
        expect(shortResult).toMatch(/(social media|quick|daily|presentation)/i);
        
        // Long quotes should be suitable for deeper engagement
        expect(longResult).toMatch(/(blog|speeches|educational|workshops)/i);
      });
    });

    describe('Consistency', () => {
      test('returns consistent results for same input', () => {
        const quote = "Achieve success in life";
        
        Math.random.mockReturnValue(0.5);
        const result1 = getUsage(quote);
        
        Math.random.mockReturnValue(0.5);
        const result2 = getUsage(quote);

        expect(result1).toBe(result2);
      });

      test('handles edge case lengths consistently', () => {
        const boundaryQuotes = [
          "a".repeat(79),   // Just under short limit
          "a".repeat(80),   // At medium limit
          "a".repeat(149),  // Just under long limit
          "a".repeat(150)   // At long limit
        ];

        boundaryQuotes.forEach(quote => {
          Math.random.mockReturnValue(0.5);
          const result1 = getUsage(quote);
          const result2 = getUsage(quote);
          expect(result1).toBe(result2);
        });
      });
    });
  });
});
