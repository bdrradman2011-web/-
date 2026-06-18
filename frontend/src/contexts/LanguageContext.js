import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const { i18n } = useTranslation();
  const [language, setLanguage] = useState(localStorage.getItem('language') || 'en');
  const [dir, setDir] = useState(language === 'ar' ? 'rtl' : 'ltr');

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    document.body.style.direction = dir;
  }, [language, dir]);

  const changeLanguage = useCallback((newLang) => {
    setLanguage(newLang);
    setDir(newLang === 'ar' ? 'rtl' : 'ltr');
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  }, [i18n]);

  const isRTL = dir === 'rtl';

  const contextValue = useMemo(() => ({
    language,
    dir,
    changeLanguage,
    isRTL
  }), [language, dir, changeLanguage, isRTL]);

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);