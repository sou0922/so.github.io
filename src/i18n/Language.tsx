import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { profile } from '../data/profile';
import { japanese } from './ja';
export type Language = 'en' | 'ja' | 'marmot';
export type LocalizedText = string | { en: string; ja: string; marmot?: string };

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: (text: LocalizedText) => string;
} | null>(null);

const marmotWords: Record<string, string> = {
  'About me': 'もきゅ紹介', 'Works': 'おしごともきゅ', 'Research & Projects': '研究もきゅもきゅ',
  'Chat with Marmot': 'もきゅとおしゃべり', 'Close chat': 'とじるもきゅ',
  'Message for Marmot': 'もきゅへのおてがみ', 'Send message': 'とどけもきゅ！',
  'Say something nice…': 'なにか話すもきゅ…', 'Say hello': 'もしもしもきゅ',
  'Switch to night mode': 'よるにするもきゅ', 'Switch to day mode': 'ひるにするもきゅ',
  'You': 'きみもきゅ', 'Marmot': 'もきゅ', 'Marmot is thinking…': 'もきゅ……むにゃ……',
  'Marmot by Fanconi': 'Marmot by Fanconi',
};

function marmot(text: string) {
  if (marmotWords[text]) return marmotWords[text];
  const syllables = ['もきゅもきゅ、きゅるる！', 'ぷいっ、もふもふ。', 'きゅっきゅ、もきゅ〜。', 'むにゃ、きゅいっ！'];
  let hash = 0;
  for (const char of text) hash = (hash + char.charCodeAt(0)) % syllables.length;
  return syllables[hash];
}
export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { const saved = localStorage.getItem('portfolio-language'); return saved === 'ja' || saved === 'marmot' ? saved : 'en'; } catch { return 'en'; }
  });
  useEffect(() => {
    document.documentElement.lang = language === 'en' ? 'en' : 'ja';
    document.documentElement.dataset.language = language;
    document.querySelector('meta[name="description"]')?.setAttribute('content', language === 'en'
      ? `${profile.name} — ${profile.role.en}. AI, distributed learning and software engineering.`
      : `${profile.role.ja}、${profile.name}のポートフォリオ。AI・分散学習・ソフトウェア開発。`);
    try { localStorage.setItem('portfolio-language', language); } catch { /* Storage is optional. */ }
  }, [language]);
  function t(text: LocalizedText): string {
    if (typeof text === 'string') {
      if (language === 'en' || !japanese[text]) return text;
      return language === 'ja' ? japanese[text] : marmot(text);
    }
    if (language === 'marmot') return text.marmot ?? marmot(text.en);
    return text[language];
  }
  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>;
}
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('LanguageProvider is required.');
  return context;
}
