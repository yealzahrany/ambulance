import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n, { loadLanguage, changeLanguage as changeI18nLanguage } from '../i18n';

interface LanguageContextType {
  language: 'en' | 'ar';
  changeLanguage: (lang: 'en' | 'ar') => Promise<void>;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<'en' | 'ar'>('ar');

  useEffect(() => {
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    const savedLang = await loadLanguage();
    setLanguage(savedLang as 'en' | 'ar');
  };

  const changeLanguage = async (lang: 'en' | 'ar') => {
    await changeI18nLanguage(lang);
    setLanguage(lang);
  };

  const t = (key: string): string => {
    return i18n.t(key);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
