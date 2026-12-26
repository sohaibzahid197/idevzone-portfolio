'use client';

import { ArrowUp, Check } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { liveAppCount } from '@/lib/data';
import { sendMessage } from '@/lib/send-message';
import { siteConfig } from '@/lib/site-config';

type Key = 'kind' | 'idea' | 'start' | 'name' | 'email';
export type Answers = Partial<Record<Key, string>>;

interface Question {
  key: Key;
  /** Name of the answer in the summary and in the email. */
  label: string;
  ask: (answers: Answers) => string;
  options?: string[];
  placeholder: string;
  maxLength: number;
  /** What is wrong with an answer, or nothing when it is fine. */
  check: (value: string) => string | undefined;
}

const ideaQuestions: Record<string, string> = {
  'New app': 'Nice. What should the app do, and who is it for?',
  'Fix my app': 'I can help with that. Which app is it, and what is going wrong?',
  Redesign: 'Good. Which app is it, and what should feel better?',
};

const questions: Question[] = [
  {
    key: 'kind',
    label: 'Project',
    ask: () => 'Hi, I’m Sohaib. What are you building?',
    options: ['New app', 'Fix my app', 'Redesign', 'Not sure'],
    placeholder: 'Or type your own',
    maxLength: 120,
    check: (value) => (value.length < 2 ? 'Pick one, or type your own.' : undefined),
  },
  {
    key: 'idea',
    label: 'Details',
    ask: ({ kind = '' }) => ideaQuestions[kind] ?? 'No problem. Tell me a little about it.',
    placeholder: 'A sentence or two',
    maxLength: 2000,
    check: (value) => (value.length < 10 ? 'A few more words, please.' : undefined),
  },
  {
    key: 'start',
    label: 'Start',
    ask: () => 'Great. When do you want to start?',
    options: ['Now', 'This month', 'Just planning'],
    placeholder: 'Or type a date',
    maxLength: 120,
    check: (value) => (value.length < 2 ? 'Pick one, or type a date.' : undefined),
  },
  {
    key: 'name',
    label: 'Name',
    ask: () => 'What is your name?',
    placeholder: 'Your name',
    maxLength: 100,
    check: (value) => (value.length < 2 ? 'Please enter your name.' : undefined),
  },
  {
    key: 'email',
    label: 'Email',
    ask: ({ name = '' }) => `Thanks, ${name.split(' ')[0].slice(0, 24)}. Which email should I reply to?`,
    placeholder: 'you@example.com',
    maxLength: 254,
    // The same rule as the API
    check: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) ? undefined : 'That email does not look right.'),
  },
];

/** The chat as one message, for the email and for the plain form. */
export function toMessage({ kind, idea, start }: Answers) {
  return [kind && `Project: ${kind}`, start && `Start: ${start}`, idea && `\n${idea}`].filter(Boolean).join('\n');
}

function whatsappLink(answers: Answers) {
  return `${siteConfig.social.whatsapp}?text=${encodeURIComponent(`Hi, I'm ${answers.name}.\n${toMessage(answers)}`)}`;
}

// Kept only until this browser tab is closed, so a refresh does not lose the chat.
const STORAGE_KEY = 'contact-chat';

/** Trims, and drops half of an emoji cut off by a length limit: links cannot hold one. */
function clean(value: string) {
  return value.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '').trim();
}

function load(): { answers: Answers; draft: string } {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
    const answers: Answers = {};
    for (const { key, check } of questions) {
      const saidBefore = saved.answers?.[key];
      const value = typeof saidBefore === 'string' ? clean(saidBefore) : '';
      if (!check(value)) answers[key] = value;
    }
    return { answers, draft: typeof saved.draft === 'string' ? saved.draft : '' };
  } catch {
    return { answers: {}, draft: '' };
  }
}

function save(answers: Answers, draft = '') {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ answers, draft }));
  } catch {
    // Private windows can refuse storage; the chat still works without it.
  }
}

/** Forgets the saved chat once its message is sent. */
export function clearChat() {
  save({});
}

function Bubble({ from, children }: { from: 'me' | 'visitor'; children: React.ReactNode }) {
  return (
    <div
      className={`bubble max-w-[85%] whitespace-pre-line break-words rounded-2xl px-4 py-2.5 ${
        from === 'me' ? 'self-start rounded-bl-md bg-[#23262e]' : 'self-end rounded-br-md bg-[#ffc94d] text-[#0b0c0f]'
      }`}
    >
      <span className="sr-only">{from === 'me' ? 'Sohaib: ' : 'You: '}</span>
      {children}
    </div>
  );
}

interface ContactChatProps {
  answers: Answers;
  onAnswers: (answers: Answers) => void;
  onSent: (sent: boolean) => void;
  /** True while a message is on its way. */
  onBusy: (busy: boolean) => void;
}

/** The contact form as a conversation: five short questions, a summary, then send. */
export default function ContactChat({ answers, onAnswers, onSent, onBusy }: ContactChatProps) {
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState<Key | null>(null);
  const [typing, setTyping] = useState(false);
  const [problem, setProblem] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const log = useRef<HTMLDivElement>(null);
  const footer = useRef<HTMLDivElement>(null);
  const trap = useRef<HTMLInputElement>(null);
  /** Set once the visitor uses the chat, so loading the page never moves the focus. */
  const moveFocus = useRef(false);
  /** Stops a second click before the button has had time to change. */
  const busy = useRef(false);

  const question = questions.find(({ key }) => (editing ? key === editing : !answers[key]));
  const sending = status === 'sending';
  const sent = status === 'sent';

  useEffect(() => {
    const id = setTimeout(() => {
      const saved = load();
      if (Object.keys(saved.answers).length > 0) onAnswers(saved.answers);
      if (saved.draft) setDraft(saved.draft);
    });
    return () => clearTimeout(id);
    // Only once, when the chat first shows
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!typing) return;
    const id = setTimeout(() => setTyping(false), 650);
    return () => clearTimeout(id);
  }, [typing]);

  // Keep the newest message in view, and hand the keyboard to whatever comes next
  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
    if (typing || !moveFocus.current) return;
    moveFocus.current = false;
    footer.current?.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true });
  }, [typing, question?.key, status, problem, answers]);

  const next = () => {
    moveFocus.current = true;
    setProblem('');
    setDraft('');
    setTyping(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };

  const answer = (raw: string) => {
    if (!question || typing) return;
    const value = clean(raw);
    const wrong = question.check(value);
    if (wrong) {
      setProblem(wrong);
      return;
    }
    const all = { ...answers, [question.key]: value };
    onAnswers(all);
    save(all);
    setEditing(null);
    next();
  };

  const edit = (key: Key) => {
    if (sending) return;
    next();
    setStatus('idle');
    setEditing(key);
    // A picked option is marked on its button; anything typed goes back in the field
    const current = answers[key] ?? '';
    if (!questions.find((item) => item.key === key)?.options?.includes(current)) setDraft(current);
  };

  const keepAnswer = () => {
    moveFocus.current = true;
    setProblem('');
    setDraft('');
    setEditing(null);
  };

  const send = async () => {
    if (busy.current) return;
    busy.current = true;
    onBusy(true);
    moveFocus.current = true;
    setProblem('');
    setStatus('sending');
    const error = await sendMessage({
      name: answers.name ?? '',
      email: answers.email ?? '',
      message: toMessage(answers),
      fax: trap.current?.value ?? '',
    });
    busy.current = false;
    onBusy(false);
    moveFocus.current = true;
    setProblem(error ?? '');
    setStatus(error ? 'error' : 'sent');
    if (!error) {
      clearChat();
      onSent(true);
    }
  };

  const startAgain = () => {
    const { name, email } = answers;
    onAnswers({ name, email });
    onSent(false);
    setStatus('idle');
    next();
  };

  const changeDraft = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setDraft(event.target.value);
    setProblem('');
    if (!editing) save(answers, event.target.value);
  };

  const field = {
    'data-next': question?.options ? undefined : true,
    name: question?.key,
    value: draft,
    onChange: changeDraft,
    maxLength: question?.maxLength,
    placeholder: question?.placeholder,
    'aria-label': question?.ask(answers),
    'aria-invalid': Boolean(problem),
    'aria-describedby': problem ? 'chat-problem' : undefined,
    enterKeyHint: 'send' as const,
    // 16px text stops iOS Safari zooming the page when the field gets focus
    className:
      'min-w-0 flex-1 rounded-3xl border border-white/25 bg-[#17191f] px-4 py-2.5 text-base leading-snug text-white placeholder-[#9a9ca3] outline-none transition-colors focus:border-white',
  };

  // Up to the current question; all of them while checking or changing an answer
  const answered = question && !editing ? questions.slice(0, questions.indexOf(question)) : questions;

  return (
    <div className="relative flex [overflow-anchor:none] h-[min(42rem,calc(100svh-6.5rem))] min-h-[27rem] flex-col overflow-hidden rounded-[2.5rem] border-[6px] border-[#050506] bg-[#0f1116] shadow-[var(--phone-frame),0_40px_80px_-30px_rgb(0_0_0/0.7)] short:min-h-[20rem]">
      <div className="flex items-center gap-3 px-5 pb-3 pt-5 short:pt-3">
        <Image src="/sohaib-zahid.jpeg" alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
        <div className="leading-tight">
          <p className="font-semibold">{siteConfig.name}</p>
          <p className="mt-0.5 text-sm text-muted">Replies within 24 hours</p>
        </div>
      </div>
      {/* How far along the visitor is */}
      <div aria-hidden="true" className="h-0.5 bg-white/15">
        <div
          className="h-full origin-left bg-[#ffc94d] transition-transform duration-500"
          style={{ transform: `scaleX(${answered.length / questions.length})` }}
        />
      </div>

      <div
        ref={log}
        role="log"
        aria-label="Chat with Sohaib"
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain px-4 py-5 text-base leading-snug"
      >
        {/* Fills the empty start of the chat; hidden where the phone is too short for it */}
        <div className="flex flex-col items-center pb-2 pt-3 text-center text-sm text-muted [@media(max-height:700px)]:hidden">
          <div className="flex -space-x-2.5 pb-3">
            {['biteset', 'digitalzikr', 'miriver', 'pastlight', 'timberlens'].map((id) => (
              <Image key={id} src={`/apps/${id}-icon.webp`} alt="" width={44} height={44} className="app-icon h-11 w-11 ring-[3px] ring-[#0f1116]" />
            ))}
          </div>
          <p>{liveAppCount} live apps</p>
          <p>5.0 on Upwork, Top Rated</p>
        </div>
        <div className="mt-auto" />
        {answered.map(({ key, ask }) => (
          <div key={key} className="contents">
            <Bubble from="me">{ask(answers)}</Bubble>
            <Bubble from="visitor">{answers[key]}</Bubble>
          </div>
        ))}

        {typing ? (
          <div aria-hidden="true" className="bubble flex gap-1 self-start rounded-2xl rounded-bl-md bg-[#23262e] px-4 py-4">
            {[0, 1, 2].map((dot) => (
              <span key={dot} className="typing-dot h-1.5 w-1.5 rounded-full bg-white/70" style={{ animationDelay: `${dot * 0.15}s` }} />
            ))}
          </div>
        ) : question ? (
          <Bubble key={`ask-${question.key}`} from="me">
            {editing ? 'Sure. What should it say?' : question.ask(answers)}
          </Bubble>
        ) : (
          <div className="bubble w-full self-start rounded-2xl rounded-bl-md bg-[#23262e] px-4 py-3">
            <p>
              <span className="sr-only">Sohaib: </span>
              {sent ? 'This is what you sent:' : 'Does this look right?'}
            </p>
            <dl className="mt-2 text-base">
              {questions.map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2 border-t border-white/15 sm:gap-3">
                  <dt className="w-14 shrink-0 text-sm text-muted">{label}</dt>
                  <dd className="min-w-0 flex-1 py-2 [overflow-wrap:anywhere]">
                    <span className="line-clamp-2">{answers[key]}</span>
                  </dd>
                  {!sent && (
                    <dd>
                      <button
                        type="button"
                        onClick={() => edit(key)}
                        aria-disabled={sending}
                        aria-label={`Edit ${label.toLowerCase()}`}
                        className="-mr-2 min-h-11 min-w-11 px-2 text-sm font-semibold text-[#ffc94d] hover:underline aria-disabled:opacity-50"
                      >
                        Edit
                      </button>
                    </dd>
                  )}
                </div>
              ))}
            </dl>
          </div>
        )}
        {sent && (
          <>
            <p className="bubble flex items-center gap-1 self-end text-sm text-muted">
              <Check className="h-4 w-4 text-[#ffc94d]" aria-hidden="true" /> Sent
            </p>
            <Bubble from="me">
              Got it. I&apos;ll reply to {answers.email} within 24 hours.
            </Bubble>
          </>
        )}
      </div>

      <div ref={footer} className="border-t border-line px-3 pb-4 pt-3 short:pb-3">
        {/* A trap for bots: people never see it or reach it with the keyboard */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor="fax">Leave this empty</label>
          <input ref={trap} type="text" id="fax" name="fax" tabIndex={-1} autoComplete="off" />
        </div>
        {problem && (
          <p id="chat-problem" role="alert" className="px-2 pb-2.5 text-sm text-[#ff9d94]">
            {problem}
            {status === 'error' && (
              <>
                {' '}
                Your answers are still here. You can also email{' '}
                <a href={`mailto:${siteConfig.email}`} className="underline">
                  {siteConfig.email}
                </a>
                .
              </>
            )}
          </p>
        )}

        {question ? (
          <>
            {question.options && !typing && (
              <div className="flex flex-wrap gap-2 pb-3">
                {question.options.map((option, index) => (
                  <button
                    key={option}
                    type="button"
                    data-next={index === 0 ? true : undefined}
                    onClick={() => answer(option)}
                    aria-pressed={editing ? answers[question.key] === option : undefined}
                    className="bubble min-h-11 rounded-full border border-[#ffc94d]/70 px-4 font-semibold text-[#ffc94d] transition-colors hover:bg-[#ffc94d] hover:text-[#0b0c0f] aria-pressed:bg-[#ffc94d] aria-pressed:text-[#0b0c0f]"
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}
            <form
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                answer(draft);
              }}
              className="flex items-end gap-2"
            >
              {question.key === 'idea' ? (
                <textarea
                  {...field}
                  rows={2}
                  onKeyDown={(event) => {
                    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    answer(draft);
                  }}
                  className={`${field.className} max-h-32 resize-none [field-sizing:content]`}
                />
              ) : (
                <input
                  {...field}
                  type={question.key === 'email' ? 'email' : 'text'}
                  autoComplete={question.key === 'email' || question.key === 'name' ? question.key : 'off'}
                />
              )}
              <button
                type="submit"
                aria-label="Send answer"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#ffc94d] text-[#0b0c0f] transition-colors hover:bg-[#ffd678]"
              >
                <ArrowUp className="h-5 w-5" aria-hidden="true" />
              </button>
            </form>
            {editing && !typing && (
              <button
                type="button"
                onClick={keepAnswer}
                className="mx-auto mt-2 flex min-h-11 items-center px-3 text-sm font-semibold text-muted underline decoration-white/30 underline-offset-4 hover:text-white"
              >
                Keep current answer
              </button>
            )}
          </>
        ) : typing ? null : sent ? (
          <button
            type="button"
            data-next
            onClick={startAgain}
            className="min-h-12 w-full rounded-full border border-white/30 font-semibold transition-colors hover:bg-white/10"
          >
            Send another message
          </button>
        ) : (
          <div className="space-y-2">
            <button
              type="button"
              data-next
              onClick={send}
              aria-disabled={sending}
              className="min-h-12 w-full rounded-full bg-[#ffc94d] font-semibold text-[#0b0c0f] transition-colors hover:bg-[#ffd678] aria-disabled:opacity-60"
            >
              {sending ? 'Sending...' : status === 'error' ? 'Try again' : 'Send message'}
            </button>
            <a
              href={whatsappLink(answers)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(event) => {
                // The same message must not go out twice
                if (busy.current) event.preventDefault();
              }}
              aria-disabled={sending}
              className="flex min-h-12 items-center justify-center rounded-full border border-white/30 font-semibold transition-colors hover:bg-white/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
            >
              Continue on WhatsApp
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
