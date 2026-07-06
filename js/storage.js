const keys = {
  currentUser: "habitFlowCurrentUser",
  darkMode: "habitFlowDarkMode",
  favoriteHabits: "habitFlowFavoriteHabits",
  preferences: "habitFlowPreferences"
};

export const readStorage = (key, fallback = null) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

export const removeStorage = (key) => {
  localStorage.removeItem(key);
};

export const getCurrentUser = () => readStorage(keys.currentUser);
export const setCurrentUser = (user) => writeStorage(keys.currentUser, user);

export const getDarkMode = () => readStorage(keys.darkMode, false);
export const setDarkMode = (enabled) => writeStorage(keys.darkMode, Boolean(enabled));

export const getFavoriteHabits = () => readStorage(keys.favoriteHabits, []);
export const setFavoriteHabits = (ids) => writeStorage(keys.favoriteHabits, ids);

export const getPreferences = () => readStorage(keys.preferences, {
  themePreference: "system",
  habitView: "grid",
  pageSize: 6
});

export const setPreferences = (preferences) => {
  writeStorage(keys.preferences, { ...getPreferences(), ...preferences });
};

export const clearSession = () => {
  removeStorage(keys.currentUser);
  removeStorage(keys.darkMode);
  removeStorage(keys.favoriteHabits);
  removeStorage(keys.preferences);
};

export { keys };
