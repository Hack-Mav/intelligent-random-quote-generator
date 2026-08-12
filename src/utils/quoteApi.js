import { selectRandomQuote } from './selectRandomQuote';
import { fallbackQuotes } from '../data/fallbackQuotes';

const API_URL = 'https://api.quotable.io/random';
const MAX_RETRIES = 2;


export const fetchQuote = async (retryCount = 0) => {
  try {
    // Try API with a short timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout
    
    const response = await fetch(API_URL, {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      }
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.content || !data.author) {
      throw new Error('Invalid quote data received');
    }
    
    return {
      quote: data.content.trim(),
      author: data.author.trim() || 'Unknown'
    };
    
  } catch (error) {
    console.warn(`API attempt ${retryCount + 1} failed:`, error.message);
    
    // Retry logic
    if (retryCount < MAX_RETRIES) {
      console.log(`Retrying... Attempt ${retryCount + 2} of ${MAX_RETRIES + 1}`);
      // Add exponential backoff delay
      const delay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s...
      await new Promise(resolve => setTimeout(resolve, delay));
      return fetchQuote(retryCount + 1);
    }
    
    // All retries failed, use fallback
    console.warn('All API attempts failed, using fallback quote');
    return selectRandomQuote(fallbackQuotes);
  }
};

export const getFallbackQuote = () => {
  return selectRandomQuote(fallbackQuotes);
};
