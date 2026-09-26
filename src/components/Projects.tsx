import EntryMeta from './EntryMeta';
import { useLanguage } from '../i18n/Language';
import { projects } from '../data/projects';

export default function Projects() {
  const { t } = useLanguage();
  return <section className="section-shell section-block" id="projects" aria-labelledby="page-heading">
    {projects.map(project => <article className="project-card" key={project.id}>
      <EntryMeta category={project.category} year={project.year} />
      <div>
        <h3>{t(project.title)}</h3>
        {project.authors && <p className="project-authors">{t(project.authors)}</p>}
        {project.venue && <p className="project-venue">{t(project.venue)}</p>}
        <p className="project-description">{t(project.description)}</p>
        {project.link && <a className="project-link" href={project.link} target="_blank"
          rel="noreferrer" data-reaction="projects">
          {t(project.linkLabel || 'Link')} <span aria-hidden="true">↗</span>
        </a>}
      </div>
    </article>)}
  </section>;
}
