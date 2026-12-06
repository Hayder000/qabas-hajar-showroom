'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useHasHydrated, useShowroomStore } from '@/store/useShowroomStore';

export function NewsletterSection() {
  const t = useTranslations('Home');
  const hydrated = useHasHydrated();
  const savedEmail = useShowroomStore((s) => s.newsletterEmail);
  const setNewsletterEmail = useShowroomStore((s) => s.setNewsletterEmail);

  const [emailInput, setEmailInput] = useState('');
  const [error, setError] = useState(false);

  const activeEmail = hydrated ? savedEmail : null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = emailInput.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
      setError(true);
      return;
    }
    setError(false);
    setNewsletterEmail(cleaned);
    setEmailInput('');
  }

  return (
    <section className="border-hairline bg-plinth border-t">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 py-12 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <div className="max-w-lg space-y-1.5">
          <h2 className="font-display-title text-basalt text-2xl font-semibold">
            {t('newsletterTitle')}
          </h2>
          <p className="text-slate text-sm">{t('newsletterSubtitle')}</p>
        </div>

        <div className="w-full max-w-md">
          {activeEmail ? (
            <p
              role="status"
              className="border-bronze/40 bg-chalk text-bronze border px-4 py-3 text-sm"
            >
              {t('newsletterSuccess', { email: activeEmail })}
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-2">
              <div className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="newsletter-email" className="sr-only">
                  {t('newsletterPlaceholder')}
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder={t('newsletterPlaceholder')}
                  className="border-hairline bg-chalk text-basalt placeholder:text-slate/70 min-h-[48px] flex-1 border px-4 text-base"
                />
                <button
                  type="submit"
                  className="bg-bronze hover:bg-bronze-hover min-h-[48px] px-6 text-sm font-medium text-white transition-colors"
                >
                  {t('newsletterSubmit')}
                </button>
              </div>
              {error ? (
                <p role="alert" className="text-xs text-red-700">
                  {t('newsletterInvalid')}
                </p>
              ) : null}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
