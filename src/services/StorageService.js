const FAVORITES_KEY = 'quoteFavorites';
const MAX_FAVORITES = 50;

const ensureLocalStorageAvailable = () => {
  if (typeof localStorage === 'undefined') {
    throw new Error('localStorage is not available');
  }
};

export const saveFavorite = (quote) => {
  ensureLocalStorageAvailable();

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    let favorites = [];

    if (stored) {
      favorites = JSON.parse(stored);
    }

    const newFavorite = {
      ...quote,
      timestamp: new Date().toISOString()
    };

    const existingIndex = favorites.findIndex((fav) =>
      fav.id ? 
        fav.id === quote.id : 
        fav.quote === quote.quote && fav.author === quote.author
    );

    if (existingIndex !== -1) {
      favorites[existingIndex] = newFavorite;
    } else {
      favorites.unshift(newFavorite);

      if (favorites.length > MAX_FAVORITES) {
        favorites = favorites.slice(0, MAX_FAVORITES);
      }
    }

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    return true;
  } catch (error) {
    console.error('Error saving favorite:', error);
    return false;
  }
};

export const getFavorites = () => {
  ensureLocalStorageAvailable();

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    if (!stored) {
      return [];
    }
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error retrieving favorites:', error);
    return [];
  }
};

export const removeFavorite = (quote) => {
  ensureLocalStorageAvailable();

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    const favorites = stored ? JSON.parse(stored) : [];

    const filteredFavorites = favorites.filter(
      (fav) => fav.id ? 
        fav.id !== quote.id : 
        !(fav.quote === quote.quote && fav.author === quote.author)
    );

    localStorage.setItem(FAVORITES_KEY, JSON.stringify(filteredFavorites));
    return true;
  } catch (error) {
    console.error('Error removing favorite:', error);
    return false;
  }
};

export const isFavorite = (quote) => {
  ensureLocalStorageAvailable();

  try {
    const stored = localStorage.getItem(FAVORITES_KEY);
    const favorites = stored ? JSON.parse(stored) : [];

    return favorites.some(
      (fav) => fav.id ? 
        fav.id === quote.id : 
        fav.quote === quote.quote && fav.author === quote.author
    );
  } catch (error) {
    console.error('Error checking favorite status:', error);
    return false;
  }
};

export const clearFavorites = () => {
  ensureLocalStorageAvailable();

  try {
    localStorage.removeItem(FAVORITES_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing favorites:', error);
    return false;
  }
};
