'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { isValidEmail, isValidJordanMobile } from '@/lib/validation';

export function ContactForm() {
  const t = useTranslations('Contact');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !isValidEmail(email) || !message.trim()) {
      setErrorMsg(t('errorRequired'));
      return;
    }
    if (phone.trim() && !isValidJordanMobile(phone)) {
      setErrorMsg(t('errorPhone'));
      return;
    }
    setErrorMsg(null);
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div role="status" className="border-bronze/40 bg-plaster border p-6">
        <h3 className="text-bronze text-lg font-semibold">{t('successTitle')}</h3>
        <p className="text-basalt mt-2 text-sm">{t('successBody')}</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="contact-name" className="text-basalt mb-1.5 block text-sm font-medium">
          {t('nameLabel')}
        </label>
        <input
          id="contact-name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border-hairline bg-chalk text-basalt min-h-[48px] w-full border px-3.5 text-base"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="text-basalt mb-1.5 block text-sm font-medium">
          {t('emailLabel')}
        </label>
        <input
          id="contact-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border-hairline bg-chalk text-basalt min-h-[48px] w-full border px-3.5 text-base"
        />
      </div>

      <div>
        <label htmlFor="contact-phone" className="text-basalt mb-1.5 block text-sm font-medium">
          {t('phoneFieldLabel')}
        </label>
        <input
          id="contact-phone"
          type="tel"
          dir="ltr"
          inputMode="tel"
          autoComplete="tel"
          placeholder="+962 79 000 0000"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="border-hairline bg-chalk text-basalt min-h-[48px] w-full border px-3.5 text-base"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="text-basalt mb-1.5 block text-sm font-medium">
          {t('messageLabel')}
        </label>
        <textarea
          id="contact-message"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="border-hairline bg-chalk text-basalt w-full border p-3.5 text-base"
        />
      </div>

      {errorMsg ? (
        <p role="alert" className="text-sm font-medium text-red-700">
          {errorMsg}
        </p>
      ) : null}

      <button
        type="submit"
        className="bg-bronze hover:bg-bronze-hover min-h-[48px] px-6 py-3 text-sm font-medium text-white transition-colors"
      >
        {t('submit')}
      </button>
    </form>
  );
}
