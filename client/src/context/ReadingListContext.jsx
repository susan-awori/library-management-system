import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

const STORAGE_KEY = 'readingList';
const ReadingListContext = createContext(null);

export function readingListReducer(state, action) {
  switch (action.type) {
    case 'ADD_BOOK':
      if (state.some((book) => String(book.id) === String(action.book.id))) {
        return state;
      }
      return [...state, action.book];
    case 'REMOVE_BOOK':
      return state.filter((book) => String(book.id) !== String(action.bookId));
    case 'CLEAR_LIST':
      return [];
    default:
      throw new Error(`Unknown reading list action: ${action.type}`);
  }
}

function restoreReadingList() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const books = JSON.parse(stored);
    if (!Array.isArray(books)) {
      throw new TypeError('Saved reading list must be an array');
    }
    return books.filter((book) => book && book.id !== undefined);
  } catch (error) {
    console.error('Unable to restore the saved reading list:', error);
    return [];
  }
}

export function ReadingListProvider({ children }) {
  const [books, dispatch] = useReducer(readingListReducer, undefined, restoreReadingList);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
    } catch (error) {
      console.error('Unable to save the reading list:', error);
    }
  }, [books]);

  const value = useMemo(() => ({
    books,
    addBook: (book) => dispatch({ type: 'ADD_BOOK', book }),
    removeBook: (bookId) => dispatch({ type: 'REMOVE_BOOK', bookId }),
    clearList: () => dispatch({ type: 'CLEAR_LIST' }),
  }), [books]);

  return (
    <ReadingListContext.Provider value={value}>
      {children}
    </ReadingListContext.Provider>
  );
}

export function useReadingList() {
  const context = useContext(ReadingListContext);
  if (!context) {
    throw new Error('useReadingList must be used within a ReadingListProvider');
  }
  return context;
}
