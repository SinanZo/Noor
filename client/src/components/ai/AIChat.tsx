import { useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'next-i18next';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

type Result = {
  success: boolean;
  answer?: string;
  quranRefs?: Array<{ surah: number; ayah: number }>;
  hadithRefs?: Array<{ refId: string; collection: string; book: number; number: string }>;
};

export default function AIChat() {
  const { t } = useTranslation('ai');
  const token = useAuth(state => state.token);
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = question.trim();
    if (!token || busy || !q || q.length > 1000) return;
    setBusy(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post<Result>('/ai/ask', { q }, { timeout: 30000 });
      if (!data.success || !data.answer || !(data.quranRefs?.length || data.hadithRefs?.length)) {
        setError('serviceUnavailable');
      } else {
        setResult(data);
      }
    } catch {
      setError('serviceUnavailable');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-xl border border-gray-300 dark:border-gray-700 p-5">
      <p className="mb-4 text-sm">{t('aiDisclaimer')}</p>
      <form onSubmit={submit} aria-busy={busy}>
        <label htmlFor="ai-question" className="block font-semibold mb-2">{t('askQuestion')}</label>
        <textarea id="ai-question" value={question} onChange={event => setQuestion(event.target.value)}
          placeholder={t('questionPlaceholder')} maxLength={1000} rows={4} required
          className="w-full rounded border p-3 bg-transparent" />
        {!token && <p className="mt-2">{t('signInRequired')}</p>}
        <button type="submit" disabled={!token || busy || !question.trim()}
          className="mt-3 rounded bg-emerald-700 px-4 py-2 text-white disabled:opacity-50">
          {busy ? t('loadingAnswer') : t('getAnswer')}
        </button>
      </form>
      {error && <p role="alert" className="mt-4">{t(error)}</p>}
      {result?.answer && (
        <div aria-live="polite" className="mt-6">
          <p className="whitespace-pre-wrap">{result.answer}</p>
          <h2 className="font-semibold mt-4">{t('retrievedSources')}</h2>
          <ul className="list-disc list-inside">
            {result.quranRefs?.map(ref => <li key={ref.surah + ':' + ref.ayah}>{t('quranReference')} {ref.surah}:{ref.ayah}</li>)}
            {result.hadithRefs?.map(ref => <li key={ref.refId}>{ref.collection} {ref.book}:{ref.number}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
