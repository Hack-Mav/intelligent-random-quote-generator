import { selectRandomQuote } from './selectRandomQuote';

const API_URL = 'https://api.quotable.io/random';
const MAX_RETRIES = 2;

const fallbackQuotes = [
  { quote: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
  { quote: "The best way to predict the future is to create it.", author: "Peter Drucker" },
  { quote: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
  { quote: "The only impossible journey is the one you never begin.", author: "Tony Robbins" },
  { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
  { quote: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { quote: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
  { quote: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
  { quote: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
  { quote: "Success is not how high you have climbed, but how you make a positive difference to the world.", author: "Roy T. Bennett" },
  { quote: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson" },
  { quote: "The harder you work for something, the greater you'll feel when you achieve it.", author: "Anonymous" },
  { quote: "Dream bigger. Do bigger.", author: "Anonymous" },
  { quote: "Wake up with determination. Go to bed with satisfaction.", author: "Anonymous" },
  { quote: "Do something today that your future self will thank you for.", author: "Sean Patrick Flanery" },
  { quote: "Little things make big days.", author: "Anonymous" },
  { quote: "It's going to be hard, but hard does not mean impossible.", author: "Anonymous" },
  { quote: "Don't wait for opportunity. Create it.", author: "Anonymous" },
  { quote: "Sometimes we're tested not to show our weaknesses, but to discover our strengths.", author: "Anonymous" },
  { quote: "The key to success is to focus on goals, not obstacles.", author: "Anonymous" }
];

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
