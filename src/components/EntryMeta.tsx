import { useLanguage, type LocalizedText } from '../i18n/Language';

export default function EntryMeta({ category, year }: { category: string; year: LocalizedText }) {
  const { t } = useLanguage();
  return <div className="entry-meta">
    <span className="category" data-category={category}>{t(category)}</span>
    {year && <span className="date">{t(year)}</span>}
  </div>;
}
