import { DayNightProvider } from './context/DayNight';
import { LanguageProvider } from './i18n/Language';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/globals.css';
import './styles/marmot.css';
import './styles/nature.css';
createRoot(document.getElementById('root')!).render(<LanguageProvider><DayNightProvider><App /></DayNightProvider></LanguageProvider>);
