import { useEffect, useState } from 'react';
import { useTranslation } from 'next-i18next';

export default function HijriCalendar() {
  const {t,i18n}=useTranslation('prayer');
  const [date,setDate]=useState('');
  useEffect(() => {
    try {
      setDate(new Intl.DateTimeFormat(i18n.language || 'en', {calendar:'islamic-umalqura',year:'numeric',month:'long',day:'numeric'}).format(new Date()));
    } catch { setDate(''); }
  },[i18n.language]);
  return <section className="card">
    <h2 className="text-xl font-bold">{t('hijriCalendar')}</h2>
    <p className="mt-3">{date || t('calendarUnavailable')}</p>
    <p className="text-sm mt-2">{t('calendarNotice')}</p>
  </section>;
}
