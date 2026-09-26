import { useDayNight } from './context/DayNight';
import { useLanguage, type Language } from './i18n/Language';
import Nature from './components/Nature';
import { lazy, Suspense, useEffect, useRef } from 'react';
import Icon from './components/Icon';
import Hero from './components/Hero';
import MarmotCompanion from './components/MarmotCompanion';
import { usePointerTracking } from './hooks/usePointerTracking';
import { usePage } from './hooks/usePage';
import { profile } from './data/profile';

const navigation = [
  { page: 'about', label: 'About me', component: lazy(() => import('./components/About')) },
  { page: 'works', label: 'Works', component: lazy(() => import('./components/Experience')) },
  { page: 'research', label: 'Research & Projects', component: lazy(() => import('./components/Projects')) },
] as const;

export default function App() {
  const { t, language, setLanguage } = useLanguage();
  const { mode, toggleMode } = useDayNight();
  const pointer = usePointerTracking();
  const page = usePage();
  const heading = useRef<HTMLHeadingElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousPage = useRef(page);
  const current = navigation.find(item => item.page === page);
  const pageLabel = current && t(current.label);
  const homeLabel = t({ en: `${profile.name}, home`, ja: `${profile.name}、ホーム` });

  useEffect(() => {
    document.title = pageLabel ? `${profile.name} — ${pageLabel}` : profile.name;
  }, [pageLabel]);

  useEffect(() => {
    if (previousPage.current !== page) (heading.current ?? main.current)?.focus({ preventScroll: true });
    previousPage.current = page;
  }, [page]);
  return <div className={`site-view view-${page}`}>
    <Nature />
    <a className="skip-link" href="#main" onClick={event => {
      event.preventDefault();
      main.current?.focus();
    }}>{t('Skip to content')}</a>
    <header className="site-header section-shell">
      <a className="home-link" href="#/" aria-label={homeLabel}>
        <img src={`${import.meta.env.BASE_URL}favicon.svg`} width="38" height="36" alt="" />
      </a>
      <nav aria-label={t('Main navigation')}>
        {navigation.map(item => <a key={item.page} href={`#/${item.page}`}
          aria-current={page === item.page ? 'page' : undefined}
          data-reaction={item.page === 'research' ? 'projects' : item.page}>{t(item.label)}</a>)}
      </nav>
      <div className="header-settings">
        <button type="button" className="theme-switch" aria-label={t(mode === 'day' ? 'Switch to night mode' : 'Switch to day mode')}
          aria-pressed={mode === 'night'} onClick={toggleMode}>
          <Icon name={mode === 'day' ? 'sun' : 'moon'} />
        </button>
        <select aria-label="Language / 言語" value={language} onChange={event => setLanguage(event.target.value as Language)}>
          <option value="ja">日本語</option>
          <option value="en">English</option>
          <option value="marmot">もきゅ語 🐾</option>
        </select>
      </div>
    </header>
    <main ref={main} id="main" tabIndex={-1} className="page-content">
      <div className="page-intro">
        {current ? <h1 id="page-heading" ref={heading} tabIndex={-1}>{pageLabel}</h1> : <Hero />}
        <MarmotCompanion pointer={pointer} compact={Boolean(current)} />
      </div>
      {current && (
        <Suspense fallback={<div className="section-shell loading-sections" role="status">{t('Loading…')}</div>}>
          <current.component />
        </Suspense>
      )}
    </main>
    <footer className="site-footer section-shell">
      <span className="footer-copyright">© {new Date().getFullYear()} {profile.name}</span>
      <div className="footer-links">
        <a href={`mailto:${profile.email}`} title={t('Say hello')} aria-label={t('Say hello')} data-reaction="contact"><Icon name="mail" /></a>
        <a href={profile.github} title="GitHub" aria-label="GitHub" data-reaction="github" target="_blank" rel="noreferrer"><Icon name="github" /></a>
        <a href={profile.linkedin} title="LinkedIn" aria-label="LinkedIn" target="_blank" rel="noreferrer"><Icon name="linkedin" /></a>
      </div>
      <span className="footer-credit">{t('Marmot by Fanconi')}</span>
    </footer>
  </div>;
}
