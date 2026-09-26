import { profile } from '../data/profile';
import { useLanguage } from '../i18n/Language';

export default function Hero() {
  const { t } = useLanguage();
  const [first, ...rest] = profile.name.split(' ');
  return <section className="hero section-shell" id="home" aria-labelledby="hero-heading">
    <h1 id="hero-heading">{first} <span>{rest.join(' ')}</span></h1>
    <p className="hero-role">{t(profile.role)}</p>
  </section>;
}
