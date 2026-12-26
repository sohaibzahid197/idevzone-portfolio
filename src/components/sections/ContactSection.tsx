'use client';

import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import ContactChat, { clearChat, toMessage, type Answers } from '@/components/ContactChat';
import { sendMessage } from '@/lib/send-message';
import { siteConfig } from '@/lib/site-config';

const contactLinks = [
  { label: 'Email', value: siteConfig.email, href: `mailto:${siteConfig.email}` },
  { label: 'WhatsApp', value: siteConfig.phone, href: siteConfig.social.whatsapp },
  { label: 'Upwork', value: 'Hire me on Upwork', href: siteConfig.social.upwork },
];

/** Same limits as the API route, so problems show before sending. */
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 5000;

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error';

// 16px text stops iOS Safari zooming the page when a field gets focus.
const fieldClasses =
  'w-full rounded-2xl border border-white/25 bg-surface px-5 py-4 text-base text-white placeholder-[#8d8f8e] outline-none transition-colors focus:border-white';

interface FormValues {
  name: string;
  email: string;
  message: string;
}

/** The same message as a plain form, for visitors who prefer one. */
function SimpleForm({ start, onSent, onBusy }: { start: FormValues; onSent: () => void; onBusy: (busy: boolean) => void }) {
  const [formData, setFormData] = useState(start);
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear a finished outcome once the visitor starts editing again, but never
    // interrupt an in-flight send.
    if (status === 'sent' || status === 'error') setStatus('idle');
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === 'sending') return;
    const fax = String(new FormData(e.currentTarget).get('fax') ?? '');
    setStatus('sending');
    onBusy(true);
    const error = await sendMessage({ ...formData, fax });
    onBusy(false);
    if (error) {
      setErrorMessage(error);
      setStatus('error');
      return;
    }
    // Only clear on success — a failed send must never destroy what was typed.
    setFormData({ name: '', email: '', message: '' });
    setStatus('sent');
    onSent();
  };

  const sending = status === 'sending';
  const typed = formData.message.trim().length;
  const missing = typed > 0 && typed < MESSAGE_MIN ? MESSAGE_MIN - typed : 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* A trap for bots: people never see it or reach it with the keyboard */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="fax">Leave this empty</label>
        <input type="text" id="fax" name="fax" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:grid-cols-1">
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
            readOnly={sending}
            minLength={2}
            maxLength={100}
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
            readOnly={sending}
            maxLength={254}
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
          readOnly={sending}
          minLength={MESSAGE_MIN}
          maxLength={MESSAGE_MAX}
          aria-describedby="message-hint"
          rows={5}
          className={`${fieldClasses} resize-y`}
          placeholder="What should the app do, and who is it for?"
        />
        <p id="message-hint" className="mt-2 text-sm text-muted">
          {missing > 0
            ? `${missing} more ${missing === 1 ? 'character' : 'characters'} to go.`
            : 'One or two sentences is enough.'}
        </p>
      </div>

      <button
        type="submit"
        aria-disabled={sending}
        className="inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-full bg-white px-8 font-semibold text-[#17191b] transition-colors hover:bg-white/85 sm:w-auto aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
      >
        {sending ? 'Sending...' : 'Send message'}
      </button>

      <div role="status">
      {status === 'sent' && (
        <p className="flex items-start gap-2 text-sm text-green-400">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <span>Thanks — your message is on its way. I&apos;ll reply within 24 hours.</span>
        </p>
      )}
      </div>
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
  );
}

export default function ContactSection() {
  const [answers, setAnswers] = useState<Answers>({});
  const [plain, setPlain] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  /** Set by the switch button, so loading the page never scrolls. */
  const switched = useRef(false);

  // The chat and the form differ in height, so start at the top of the new one
  useEffect(() => {
    if (!switched.current) return;
    switched.current = false;
    if (plain) panel.current?.querySelector<HTMLElement>('#name')?.focus({ preventScroll: true });
    panel.current?.scrollIntoView();
  }, [plain]);

  // A message that was sent must not be offered again on the other side
  const forget = () => {
    clearChat();
    setAnswers({});
    setSent(false);
  };

  return (
    <section className="contact section">
      <div className="shell grid grid-cols-1 gap-10 lg:grid-cols-[1fr_26rem] lg:grid-rows-[auto_1fr] lg:gap-x-16 xl:grid-cols-[1fr_26rem_16.5rem]">
        <div>
          <h2 className="section-title max-w-[12ch]">Tell me about your app.</h2>
          <p className="mt-5 max-w-[36ch] text-lg text-muted">
            Ask about my apps, or tell me about yours. Your message comes straight to me, and I reply within 24 hours.
          </p>
        </div>
        {/* Contact links land here, so the whole chat fits on a phone screen */}
        <div ref={panel} id="contact" className="mx-auto w-full max-w-[26rem] lg:col-start-2 lg:row-span-2 lg:row-start-1">
          {plain ? (
            // What was already said in the chat carries over
            <SimpleForm
              start={{ name: answers.name ?? '', email: answers.email ?? '', message: toMessage(answers) }}
              onSent={forget}
              onBusy={setBusy}
            />
          ) : (
            <ContactChat answers={answers} onAnswers={setAnswers} onSent={setSent} onBusy={setBusy} />
          )}
          <button
            type="button"
            onClick={() => {
              // Switching while a message is on its way could send it twice
              if (busy) return;
              if (sent) forget();
              switched.current = true;
              setPlain(!plain);
            }}
            className="mx-auto mt-4 flex min-h-11 items-center px-3 text-muted underline decoration-white/30 underline-offset-4 hover:text-white aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            aria-disabled={busy}
          >
            {plain ? 'Use the chat instead' : 'Use a simple form instead'}
          </button>
        </div>
        {/* After the chat on a phone, beside it on a computer */}
        <div className="lg:col-start-1 lg:row-start-2 xl:col-start-3 xl:row-start-1">
          <dl className="space-y-3">
            {contactLinks.map((item) => (
              <div key={item.label}>
                <dt className="text-sm text-muted">{item.label}</dt>
                <dd>
                  <a
                    href={item.href}
                    {...(item.href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                    className="inline-flex min-h-11 items-center break-all text-xl font-semibold underline decoration-white/30 underline-offset-4 hover:decoration-white"
                  >
                    {item.value}
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
