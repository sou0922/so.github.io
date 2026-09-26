import { useLanguage } from '../i18n/Language';
import { education, profile } from '../data/profile';

export default function About() {
  const { t } = useLanguage();
  return <section className="section-shell section-block" id="about" aria-labelledby="page-heading">
    <div className="about-portrait">
      <img src={profile.photo} alt="" width="96" height="96" />
      <div>
        <h2>{profile.name}</h2>
        <p>{t(profile.bio)}</p>
      </div>
    </div>
    <h2>{t('Education')}</h2>
    {education.map(item => <article className="education-row" key={item.institution.en}>
      <span className="date">{item.year}</span>
      <div>
        <h3>{t(item.institution)}</h3>
        <p>{t(item.title)}</p>
        {item.lab && <p className="muted">
          <a href={item.lab.url} target="_blank" rel="noreferrer">{t(item.lab.name)}</a>
        </p>}
        <p className="muted">{t(item.detail)}</p>
      </div>
    </article>)}
    <h2>{t('Skills')}</h2>
    <dl className="skills">
      {profile.skills.map(({ category, items }) => <div className="skill-group" key={category}>
        <dt>{t(category)}</dt>
        <dd>{items.map(skill => <span key={skill}>{skill}</span>)}</dd>
      </div>)}
    </dl>
  </section>;
}
