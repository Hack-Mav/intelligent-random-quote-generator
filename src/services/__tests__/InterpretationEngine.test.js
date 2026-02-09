import { describe, test, expect, jest, beforeEach } from '@jest/globals';
import { interpretQuote } from '../InterpretationEngine.js';

describe('InterpretationEngine', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('interpretQuote', () => {
    describe('Theme Detection - Fear Theme', () => {
      test('identifies fear theme with single keyword', () => {
        const quote = "Don't be afraid of failure";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('fear');
        expect(result.interpretation).toContain('overcoming fear');
        expect(result.confidence).toBeGreaterThan(0.3);
        expect(result.confidence).toBeLessThanOrEqual(1.0);
      });

      test('identifies fear theme with multiple fear keywords', () => {
        const quote = "Don't be scared or worry about fear and anxiety";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('fear');
        expect(result.confidence).toBeGreaterThan(0.5); // Higher confidence for multiple keywords
      });

      test('identifies fear theme with terror keyword', () => {
        const quote = "Face your terror and overcome it";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('fear');
        expect(result.interpretation).toContain('overcoming fear');
      });

      test('calculates higher confidence for repeated keywords', () => {
        const quote = "Fear fear and more fear";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('fear');
        expect(result.confidence).toBeGreaterThan(0.7); // Bonus for repeated keywords
      });
    });

    describe('Theme Detection - Belief Theme', () => {
      test('identifies belief theme with confidence keyword', () => {
        const quote = "Have confidence in yourself";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.interpretation).toContain('self-belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies belief theme with faith keyword', () => {
        const quote = "Keep faith in your abilities";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.interpretation).toContain('self-belief');
      });

      test('identifies belief theme with trust keyword', () => {
        const quote = "Trust in your journey";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.interpretation).toContain('self-belief');
      });

      test('identifies belief theme with conviction keyword', () => {
        const quote = "Act with conviction and purpose";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.interpretation).toContain('self-belief');
      });
    });

    describe('Theme Detection - Change Theme', () => {
      test('identifies change theme with change keyword', () => {
        const quote = "Embrace change in your life";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies change theme with future keyword', () => {
        const quote = "Build your future today";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
      });

      test('identifies change theme with transform keyword', () => {
        const quote = "Transform yourself completely";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
      });

      test('identifies change theme with evolve keyword', () => {
        const quote = "Evolve and grow stronger";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
      });

      test('identifies change theme with adapt keyword', () => {
        const quote = "Adapt to new circumstances";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
      });

      test('identifies change theme with growth keyword', () => {
        const quote = "Personal growth is essential";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('change');
        expect(result.interpretation).toContain('embracing change');
      });
    });

    describe('Theme Detection - Success Theme', () => {
      test('identifies success theme with success keyword', () => {
        const quote = "Success comes to those who work hard";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('success');
        expect(result.interpretation).toContain('success and achievement');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies success theme with achieve keyword', () => {
        const quote = "Achieve your dreams";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('success');
        expect(result.interpretation).toContain('success and achievement');
      });

      test('identifies success theme with accomplish keyword', () => {
        const quote = "Accomplish great things";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('success');
        expect(result.interpretation).toContain('success and achievement');
      });

      test('identifies success theme with victory keyword', () => {
        const quote = "Victory tastes sweet";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('success');
        expect(result.interpretation).toContain('success and achievement');
      });

      test('identifies success theme with win keyword', () => {
        const quote = "Win the battle within";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('success');
        expect(result.interpretation).toContain('success and achievement');
      });
    });

    describe('Theme Detection - Struggle Theme', () => {
      test('identifies struggle theme with struggle keyword', () => {
        const quote = "The struggle makes you stronger";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('struggle');
        expect(result.interpretation).toContain('overcoming challenges');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies struggle theme with hard keyword', () => {
        const quote = "Hard work pays off";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('struggle');
        expect(result.interpretation).toContain('overcoming challenges');
      });

      test('identifies struggle theme with difficult keyword', () => {
        const quote = "Difficult times build character";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('struggle');
        expect(result.interpretation).toContain('overcoming challenges');
      });

      test('identifies struggle theme with challenge keyword', () => {
        const quote = "Face every challenge head-on";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('struggle');
        expect(result.interpretation).toContain('overcoming challenges');
      });

      test('identifies struggle theme with obstacle keyword', () => {
        const quote = "Overcome every obstacle";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('struggle');
        expect(result.interpretation).toContain('overcoming challenges');
      });
    });

    describe('Theme Detection - Hope Theme', () => {
      test('identifies hope theme with hope keyword', () => {
        const quote = "Never lose hope";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies hope theme with dream keyword', () => {
        const quote = "Follow your dreams";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
      });

      test('identifies hope theme with wish keyword', () => {
        const quote = "Make a wish upon a star";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
      });

      test('identifies hope theme with aspiration keyword', () => {
        const quote = "Chase your aspirations";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
      });

      test('identifies hope theme with optimism keyword', () => {
        const quote = "Maintain optimism in dark times";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
      });
    });

    describe('Theme Detection - Action Theme', () => {
      test('identifies action theme with do keyword', () => {
        const quote = "Do what you love";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies action theme with act keyword', () => {
        const quote = "Act now or never";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
      });

      test('identifies action theme with make keyword', () => {
        const quote = "Make your own path";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
      });

      test('identifies action theme with create keyword', () => {
        const quote = "Create your destiny";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
      });

      test('identifies action theme with start keyword', () => {
        const quote = "Start today, not tomorrow";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
      });

      test('identifies action theme with begin keyword', () => {
        const quote = "Begin the journey";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('action');
        expect(result.interpretation).toContain('taking action');
      });
    });

    describe('Theme Detection - Persistence Theme', () => {
      test('identifies hope theme with continue and dream keywords', () => {
        const quote = "Continue fighting for your dreams";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('hope');
        expect(result.interpretation).toContain('hope');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('identifies persistence theme with keep keyword', () => {
        const quote = "Keep moving forward";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('persistence');
        expect(result.interpretation).toContain('persistence');
      });

      test('identifies persistence theme with never keyword', () => {
        const quote = "Never give up on yourself";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('persistence');
        expect(result.interpretation).toContain('persistence');
      });

      test('identifies persistence theme with stop keyword', () => {
        const quote = "Don't stop believing";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('persistence');
        expect(result.interpretation).toContain('persistence');
      });

      test('identifies persistence theme with quit keyword', () => {
        const quote = "Never quit when things get tough";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('persistence');
        expect(result.interpretation).toContain('persistence');
      });

      test('identifies persistence theme with give up phrase', () => {
        const quote = "Don't give up on your goals";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('persistence');
        expect(result.interpretation).toContain('persistence');
      });
    });

    describe('Confidence Score Calculation', () => {
      test('calculates higher confidence for multiple keywords from same theme', () => {
        const quote = "Believe in yourself and have confidence with faith";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.7); // Multiple keywords bonus
      });

      test('calculates higher confidence for repeated keywords', () => {
        const quote = "Believe believe and believe again";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThanOrEqual(0.8); // Repetition bonus
      });

      test('caps confidence at 1.0 maximum', () => {
        const quote = "Believe believe believe confidence faith trust conviction believe believe";
        const result = interpretQuote(quote);

        expect(result.confidence).toBeLessThanOrEqual(1.0);
        expect(result.confidence).toBe(1.0); // Should hit the cap
      });

      test('returns moderate confidence for single keyword match', () => {
        const quote = "Just believe";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
        expect(result.confidence).toBeLessThan(0.5);
      });
    });

    describe('Theme Priority and Selection', () => {
      test('selects theme with highest confidence when multiple themes match', () => {
        const quote = "Believe in yourself and achieve success"; // belief + success themes
        const result = interpretQuote(quote);

        expect(['belief', 'success']).toContain(result.theme);
        expect(result.confidence).toBeGreaterThan(0.5);
      });

      test('handles quotes with keywords from different themes', () => {
        const quote = "Don't be afraid to believe in change"; // fear + belief + change
        const result = interpretQuote(quote);

        expect(['fear', 'belief', 'change']).toContain(result.theme);
        expect(result.confidence).toBeGreaterThanOrEqual(0.4);
      });
    });

    describe('Default/Fallback Behavior', () => {
      test('returns general theme for quotes with no strong keyword matches', () => {
        const quote = "Some random text about nothing specific";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('general');
        expect(result.interpretation).toContain('timeless wisdom');
        expect(result.confidence).toBe(0.3);
      });

      test('returns general theme for empty string', () => {
        const quote = "";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('general');
        expect(result.interpretation).toContain('timeless wisdom');
        expect(result.confidence).toBe(0.3);
      });

      test('returns general theme for quotes with only punctuation', () => {
        const quote = "!!! ??? ...";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('general');
        expect(result.interpretation).toContain('timeless wisdom');
        expect(result.confidence).toBe(0.3);
      });
    });

    describe('Case Sensitivity', () => {
      test('handles lowercase quotes', () => {
        const quote = "believe in yourself";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('handles uppercase quotes', () => {
        const quote = "BELIEVE IN YOURSELF";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('handles mixed case quotes', () => {
        const quote = "BeLiEve In YoUrSeLf";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('handles title case quotes', () => {
        const quote = "Believe In Yourself";
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });
    });

    describe('Edge Cases', () => {
      test('handles quotes with special characters', () => {
        const quote = "Don't be afraid! Believe, trust, and achieve...";
        const result = interpretQuote(quote);

        expect(['fear', 'belief', 'success']).toContain(result.theme);
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('handles quotes with numbers', () => {
        const quote = "Believe in 2023 and achieve success";
        const result = interpretQuote(quote);

        expect(['belief', 'success']).toContain(result.theme);
        expect(result.confidence).toBeGreaterThan(0.3);
      });

      test('handles very long quotes', () => {
        const quote = "Believe " + "believe ".repeat(100);
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBe(1.0); // Should hit cap due to repetition
      });

      test('handles quotes with partial keyword matches', () => {
        const quote = "Belief is different from believe"; // Should match 'believe' but not 'belief'
        const result = interpretQuote(quote);

        expect(result.theme).toBe('belief');
        expect(result.confidence).toBeGreaterThan(0.3);
      });
    });

    describe('Performance', () => {
      test('processes quotes quickly', () => {
        const quote = "Believe in yourself and achieve success";
        
        const startTime = performance.now();
        const result = interpretQuote(quote);
        const endTime = performance.now();

        expect(endTime - startTime).toBeLessThan(50); // Should process within 50ms
        expect(result).toBeDefined();
        expect(result.theme).toBeDefined();
        expect(result.interpretation).toBeDefined();
        expect(result.confidence).toBeDefined();
      });

      test('handles batch processing efficiently', () => {
        const quotes = [
          "Believe in yourself",
          "Don't be afraid",
          "Embrace change",
          "Achieve success",
          "Never give up"
        ];

        const startTime = performance.now();
        const results = quotes.map(quote => interpretQuote(quote));
        const endTime = performance.now();

        expect(endTime - startTime).toBeLessThan(100); // Should process 5 quotes within 100ms
        expect(results).toHaveLength(5);
        results.forEach(result => {
          expect(result.theme).toBeDefined();
          expect(result.interpretation).toBeDefined();
          expect(result.confidence).toBeDefined();
        });
      });
    });

    describe('Output Structure', () => {
      test('returns consistent output structure', () => {
        const quote = "Believe in yourself";
        const result = interpretQuote(quote);

        expect(result).toHaveProperty('theme');
        expect(result).toHaveProperty('interpretation');
        expect(result).toHaveProperty('confidence');
        
        expect(typeof result.theme).toBe('string');
        expect(typeof result.interpretation).toBe('string');
        expect(typeof result.confidence).toBe('number');
        
        expect(result.theme.length).toBeGreaterThan(0);
        expect(result.interpretation.length).toBeGreaterThan(0);
        expect(result.confidence).toBeGreaterThanOrEqual(0);
        expect(result.confidence).toBeLessThanOrEqual(1);
      });

      test('returns valid themes from predefined set', () => {
        const validThemes = ['fear', 'belief', 'change', 'success', 'struggle', 'hope', 'action', 'persistence', 'general'];
        const quotes = [
          "Don't be afraid",
          "Believe in yourself",
          "Embrace change",
          "Achieve success",
          "The struggle is real",
          "Never lose hope",
          "Take action now",
          "Keep going",
          "Random quote text"
        ];

        quotes.forEach(quote => {
          const result = interpretQuote(quote);
          expect(validThemes).toContain(result.theme);
        });
      });
    });
  });
});
