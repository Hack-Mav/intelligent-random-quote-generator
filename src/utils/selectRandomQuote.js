export const selectRandomQuote = (quotes) => {
  if (!quotes || quotes.length === 0) {
    return {
      quote: "The only way to do great work is to love what you do.",
      author: "Steve Jobs"
    };
  }
  
  const randomIndex = Math.floor(Math.random() * quotes.length);
  return quotes[randomIndex];
};
