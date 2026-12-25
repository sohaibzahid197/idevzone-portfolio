'use client';

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { siteConfig } from '@/lib/site-config';

const contactLinks = [
  { label: 'Email', value: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { label: 'WhatsApp', value: siteConfig.phone, href: siteConfig.social.whatsapp },
  { label: 'Upwork', value: 'Hire me on Upwork', href: siteConfig.social.upwork },
];

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error';

// 16px text stops iOS Safari zooming the page when a field gets focus.
const fieldClasses =
  'w-full rounded-2xl border border-white/25 bg-surface px-5 py-4 text-base text-white placeholder-[#8d8f8e] outline-none transition-colors focus:border-white';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear a finished outcome once the visitor starts editing again, but never
    // interrupt an in-flight send.
    if (status === 'sent' || status === 'error') setStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    setErrorMessage('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data: { error?: string } | null = await res.json().catch(() => null);

      if (!res.ok) {
        setErrorMessage(
          typeof data?.error === 'string' && data.error
            ? data.error
            : 'Something went wrong while sending your message.'
        );
        setStatus('error');
        return;
      }

      // Only clear on success — a failed send must never destroy what was typed.
      setFormData({ name: '', email: '', message: '' });
      setStatus('sent');
    } catch {
      setErrorMessage('Could not reach the server. Please check your connection and try again.');
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="contact section">
      <div className="shell grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h2 className="hero-title">Tell me about your app.</h2>
          <p className="mt-5 max-w-[42ch] text-lg text-muted">
            A few lines is enough to start. I reply within 24 hours.
          </p>
          <dl className="mt-10 space-y-6">
            {contactLinks.map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd>
                  <a
                    href={item.href}
                    {...(item.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="break-words text-xl font-semibold underline decoration-white/30 underline-offset-4 hover:decoration-white"
                  >
                    {item.value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    autoComplete="name"
                    className={fieldClasses}
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label htmlFor="email" className="block text-sm font-medium mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    autoComplete="email"
                    className={fieldClasses}
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  required
                  rows={6}
                  data-lenis-prevent
                  className={`${fieldClasses} resize-none`}
                  placeholder="Tell me about your project..."
                />
              </div>

              <button
                type="submit"
                disabled={status === 'sending'}
                className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-white px-8 font-semibold text-[#17191b] transition-colors hover:bg-white/85 sm:w-auto disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {status === 'sending' ? 'Sending...' : 'Send message'}
              </button>

              {status === 'sent' && (
                <p role="status" aria-live="polite" className="flex items-start gap-2 text-sm text-green-400">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Thanks — your message is on its way. I&apos;ll reply within 24 hours.</span>
                </p>
              )}
              {status === 'error' && (
                <p role="alert" className="flex items-start gap-2 text-sm text-red-400">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    {errorMessage} Your message is still here — you can also email{' '}
                    <a href={`mailto:${siteConfig.email}`} className="underline hover:text-red-300">
                      {siteConfig.email}
                    </a>{' '}
                    directly.
                  </span>
                </p>
              )}
            </form>
      </div>
    </section>
  );
}
