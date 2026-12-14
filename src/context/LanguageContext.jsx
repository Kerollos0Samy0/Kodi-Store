import { createContext, useContext, useState, useEffect } from 'react';
import { UI_STRINGS } from '../i18n/translations';

const LANG_STORAGE_KEY = 'kodi_store_lang_v1';

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' || saved === 'ar' ? saved : 'ar';
    } catch {
      return 'ar';
    }
  });

  useEffect(() => {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const t = UI_STRINGS[lang];
  const currency = lang === 'ar' ? 'ج.م' : 'EGP';

  const pick = (objOrStr) => {
    if (!objOrStr) return '';
    if (typeof objOrStr === 'string') return objOrStr;
    return objOrStr[lang] ?? objOrStr.ar ?? objOrStr.en ?? '';
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t, currency, pick }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
