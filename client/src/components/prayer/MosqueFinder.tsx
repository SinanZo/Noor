import { useTranslation } from 'next-i18next';

export default function MosqueFinder() {
  const {t}=useTranslation('prayer');
  return <section className="card">
    <h2 className="text-xl font-bold">{t('findMosques')}</h2>
    <p className="mt-2">{t('mosqueNotice')}</p>
    <a className="btn-primary inline-block mt-3" href="https://www.google.com/maps/search/mosques/" target="_blank" rel="noopener noreferrer">{t('openMap')}</a>
  </section>;
}
