import EntryMeta from './EntryMeta';
import { experience } from '../data/experience';
import { useLanguage } from '../i18n/Language';

export default function Experience() {
  const { t } = useLanguage();
  return <section className="section-shell section-block" id="experience" aria-labelledby="page-heading">
    {experience.map(item => <article className="experience-row" key={`${typeof item.company === 'string' ? item.company : item.company.en}-${item.role.en}`}>
      <EntryMeta category={item.category} year={item.year} />
      <div>
        <h3>{t(item.company)}</h3>
        <p className="experience-role">{t(item.role)}</p>
      </div>
      <div className="experience-description">
        <p>{t(item.description)}</p>
        {item.article && <a className="project-link" href={item.article} target="_blank" rel="noreferrer">
          {t('Internship article')} <span aria-hidden="true">↗</span>
        </a>}
      </div>
    </article>)}
  </section>;
}
