import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { api } from '@/lib/api';

const names = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'] as const;
type Prayer = typeof names[number];
type Schedule = { times: Record<Prayer, string>; qibla: number; method: string };

export default function PrayerWidget() {
  const { t, i18n } = useTranslation('prayer');
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [method, setMethod] = useState('MuslimWorldLeague');
  const locale = i18n.language || 'en';

  function load() {
    setSchedule(null);
    setError('');
    if (!navigator.geolocation) { setError('locationUnavailable'); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const { data } = await api.get('/prayer/times', {
          params: { lat: coords.latitude, lng: coords.longitude, method },
          timeout: 15000,
        });
        const result = data.data as Schedule | undefined;
        if (!data.success || !result || !Number.isFinite(result.qibla) ||
            !names.every(name => typeof result.times?.[name] === 'string' && Number.isFinite(Date.parse(result.times[name])))) {
          throw new Error('Invalid schedule');
        }
        setSchedule(result);
      } catch { setError('scheduleUnavailable'); }
      finally { setBusy(false); }
    }, () => { setError('locationUnavailable'); setBusy(false); }, { timeout: 10000 });
  }

  return (
    <section className="card" aria-busy={busy}>
      <h2 className="text-xl font-bold mb-3">{t('widget.title', 'Prayer times')}</h2>
      <p className="text-sm mb-3">{t('calculationNotice')}</p>
      <label htmlFor="prayer-method" className="block">{t('calculationMethod')}</label>
      <select id="prayer-method" className="border rounded p-2 bg-transparent" value={method}
        disabled={busy} onChange={e => { setMethod(e.target.value); setSchedule(null); }}>
        {['MuslimWorldLeague','Egyptian','Karachi','UmmAlQura','Dubai','MoonsightingCommittee','NorthAmerica','Kuwait','Qatar','Singapore'].map(m =>
          <option key={m} value={m}>{m}</option>)}
      </select>
      <button className="btn-primary mt-3 block" onClick={load} disabled={busy}>
        {busy ? t('loadingSchedule') : t('useLocation')}
      </button>
      {error && <p role="alert" className="mt-3">{t(error)}</p>}
      {schedule && <div aria-live="polite" className="mt-4">
        <p>{t('calculationMethod')}: {schedule.method}</p>
        <ul className="mt-2 space-y-2">
          {names.map(name => <li key={name} className="flex justify-between">
            <span>{t(name)}</span>
            <span>{new Intl.DateTimeFormat(locale, { hour:'2-digit', minute:'2-digit' }).format(new Date(schedule.times[name]))}</span>
          </li>)}
        </ul>
      </div>}
    </section>
  );
}
