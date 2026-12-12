import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { api } from '@/lib/api';

export default function QiblaCompass() {
  const { t } = useTranslation('prayer');
  const [bearing, setBearing] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  function locate() {
    setBearing(null); setError(false);
    if (!navigator.geolocation) { setError(true); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(async ({coords}) => {
      try {
        const {data} = await api.get('/prayer/qibla', {params:{lat:coords.latitude,lng:coords.longitude},timeout:15000});
        const value = data.data?.direction;
        if (!data.success || typeof value !== 'number' || !Number.isFinite(value)) throw new Error('Invalid bearing');
        setBearing((value % 360 + 360) % 360);
      } catch { setError(true); } finally { setBusy(false); }
    }, () => {setError(true);setBusy(false);}, {timeout:10000});
  }
  return <section className="card" aria-busy={busy}>
    <h2 className="text-xl font-bold">{t('compassHeading')}</h2>
    <p className="mt-2">{t('bearingNotice')}</p>
    <button className="btn-primary mt-3" disabled={busy} onClick={locate}>{t('useLocation')}</button>
    {error && <p role="alert">{t('locationUnavailable')}</p>}
    {bearing !== null && <p className="mt-3 text-3xl font-bold" aria-live="polite">{bearing.toFixed(1)}°</p>}
  </section>;
}
