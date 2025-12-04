
// Simple offline storage utility

const NOTES_KEY = 'cosmosynapse_notes_cache';

export const saveNotesToCache = (notes) => {
  try {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    localStorage.setItem(`${NOTES_KEY}_timestamp`, Date.now());
  } catch (e) {
    console.error('Cache save failed', e);
  }
};

export const getNotesFromCache = () => {
  try {
    const data = localStorage.getItem(NOTES_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
};

export const isOnline = () => typeof navigator !== 'undefined' && navigator.onLine;
