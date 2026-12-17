import { createContext, useContext } from 'react';

export const LANG_STORAGE_KEY = 'kodi_store_lang_v1';

export const LanguageContext = createContext(null);

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
