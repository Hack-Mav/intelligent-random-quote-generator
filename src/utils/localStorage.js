const FAVORITES_KEY = 'quote-favorites';

export const getFavorites = () => {
  try {
    const favorites = localStorage.getItem(FAVORITES_KEY);
    return favorites ? JSON.parse(favorites) : [];
  } catch (error) {
    console.error('Error reading favorites from localStorage:', error);
    return [];
  }
};

export const saveFavorite = (quote) => {
  try {
    const favorites = getFavorites();
    const exists = favorites.some(fav => 
      fav.quote === quote.quote && fav.author === quote.author
    );
    
    if (!exists) {
      const newFavorites = [...favorites, { ...quote, id: Date.now() }];
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error saving favorite to localStorage:', error);
    return false;
  }
};

export const removeFavorite = (quoteId) => {
  try {
    const favorites = getFavorites();
    const newFavorites = favorites.filter(fav => fav.id !== quoteId);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(newFavorites));
    return true;
  } catch (error) {
    console.error('Error removing favorite from localStorage:', error);
    return false;
  }
};

export const isFavorite = (quote) => {
  try {
    const favorites = getFavorites();
    return favorites.some(fav => 
      fav.quote === quote.quote && fav.author === quote.author
    );
  } catch (error) {
    console.error('Error checking favorite status:', error);
    return false;
  }
};
