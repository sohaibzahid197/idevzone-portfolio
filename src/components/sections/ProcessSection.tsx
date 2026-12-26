import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import CompareSlider from '@/components/CompareSlider';
import { projects } from '@/lib/data';

const screen = '/apps/pastlight-screen.webp';
const appStoreUrl = projects.find((project) => project.id === 'pastlight')?.appStoreUrl;

/** The first idea: the same screen as pen lines, with the old photo on the left and the new one on the right. */
function Sketch() {
  return (
    <svg viewBox="0 0 200 424" className="absolute inset-0 h-full w-full bg-[#f4f1ea]" fill="none" stroke="#3a3d45" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 41l-7 7 7 7M66 45q34-3 68 0M82 54q18-2 36 0" />
      <path d="M176 42h14M180 42v-3h6v3M178 42l1 14h8l1-14" />
      {/* The photo and the line that wipes between before and after */}
      <path d="M17 66q83-3 166 0 10 1 11 11 2 106 0 213-1 10-11 11-83 3-166 0-10-1-11-11-2-107 0-213 1-10 11-11z" />
      <path d="M92 65q2 53 0 105M92 194q-2 54 0 108" />
      <path d="M92 170c7 0 12 5 12 12s-5 12-12 12-12-5-12-12 5-12 12-12zM89 178l-4 4 4 4M95 178l4 4-4 4" />
      <path d="M7 150l24-34 13 15 21-30 27 39 25-37 17 21 19-29 41 47" />
      <path d="M7 232q42-15 85-10 53 4 102-13M112 300q12-34 58-66M144 300q16-27 50-46" />
      {/* Cracks in the old photo */}
      <path d="M20 84l10 13-5 9 11 14M70 78l-8 11 7 8M24 262l13-9 6 11 15-13M68 250l-7 12 9 9" strokeWidth="1.4" />
      {/* Sun in the restored one */}
      <g transform="translate(-18 1)">
        <path d="M152 76c6 0 10 4 10 10s-4 10-10 10-10-4-10-10 4-10 10-10z" />
        <path d="M152 70v-1M136 86h-3M171 86h-3M140 74l-2-2M164 74l2-2M140 98l-2 2M164 98l2 2" strokeWidth="1.6" />
      </g>
      <path d="M16 309q21-2 42 0 7 7 0 14-21 2-42 0-7-7 0-14zM18 316l4 3 6-6M34 316h18M142 316h48" />
      <path d="M14 331q86-3 172 0 6 1 6 14t-6 15q-86 3-172 0-6-1-6-15t6-14zM78 345q22-2 44 0" />
      <path d="M14 367q39-2 78 0 4 12 0 25-39 2-78 0-4-12 0-25zM108 367q39-2 78 0 4 12 0 25-39 2-78 0-4-12 0-25zM38 379h32M132 379h32" />
    </svg>
  );
}

/** Colours, type and spacing decided, shown as a design file. */
function Design() {
  return (
    <>
      <Image src={screen} alt="" fill sizes="280px" className="object-cover" />
      <div className="absolute inset-x-[2%] top-[14.8%] h-[56.8%] border-2 border-[#ffc94d]">
        {['-left-1.5 -top-1.5', '-right-1.5 -top-1.5', '-bottom-1.5 -left-1.5', '-bottom-1.5 -right-1.5'].map((corner) => (
          <span key={corner} className={`absolute h-2.5 w-2.5 border-2 border-[#ffc94d] bg-white ${corner}`} />
        ))}
      </div>
      {/* Names the slider handle right below it */}
      <span className="absolute left-[45.6%] top-[31.5%] -translate-x-1/2 whitespace-nowrap rounded bg-[#ffc94d] px-1.5 text-[clamp(10px,4.6cqw,12px)] font-semibold leading-5 text-[#0b0c0f]">
        Drag to compare
      </span>
      {/* PastLight's own colours */}
      <div className="absolute inset-x-[24%] top-[63.5%] flex justify-between rounded-full bg-white p-[2%] shadow-xl">
        {['#0b0a09', '#221d16', '#e8963f', '#45b79c', '#f5f1e8'].map((colour) => (
          <span key={colour} className="aspect-square w-[17%] rounded-full border border-black/10" style={{ background: colour }} />
        ))}
      </div>
    </>
  );
}

/** Real component names from the PastLight app. */
const code = [
  { open: '<', tag: 'Screen', rest: '>' },
  { open: '<', tag: 'CompareSlider', rest: ' />', inside: true },
  { open: '<', tag: 'Chip', rest: ' tone="jade" />', inside: true },
  { open: '</', tag: 'Screen', rest: '>' },
];

/** The working screen with the code that draws it. The slider really works. */
function Build() {
  return (
    <>
      {/* Moved down so the code replaces the header and the photo stays whole */}
      <Image src={screen} alt="" fill sizes="280px" className="translate-y-[12%] object-cover" />
      {/* Exactly over the photo in the screenshot */}
      <CompareSlider className="absolute left-[3%] top-[27.2%] h-[56%] w-[94.4%]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[26%] border-b-2 border-[#ffc94d] bg-[#0f1116] px-[7%] pt-[12%] font-mono text-[clamp(8px,6.2cqw,13px)] leading-[1.6]">
        {code.map(({ open, tag, rest, inside }) => (
          <p key={open + tag} className={`whitespace-nowrap text-white/70 ${inside ? 'pl-2 sm:pl-3' : ''}`}>
            {open}
            <span className="text-[#ffc94d]">{tag}</span>
            {rest}
          </p>
        ))}
      </div>
    </>
  );
}

function Store() {
  return (
    <div className="absolute inset-0 bg-[#141518] px-[8%] pt-[18%] text-white">
      <div aria-hidden="true" className="flex items-center gap-3">
        <Image src="/apps/pastlight-icon.webp" alt="" width={72} height={72} className="app-icon w-[27%]" />
        <div>
          <p className="text-[clamp(13px,8cqw,20px)] font-bold leading-tight">PastLight</p>
          <p className="text-[clamp(11px,5.4cqw,14px)] leading-snug text-white/65">AI Photo Restoration</p>
        </div>
      </div>
      <a
        href={appStoreUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Get PastLight on the App Store (opens in a new tab)"
        className="relative mt-3 block rounded-full bg-[#ffc94d] py-1.5 text-center text-sm font-bold text-[#0b0c0f] transition-colors after:absolute after:-inset-y-2 after:inset-x-0 hover:bg-[#ffd678]"
      >
        Get
      </a>
      <Image src="/projects/pastlight-poster.jpg" alt="" width={560} height={315} sizes="280px" className="mt-4 rounded-lg" />
      <div className="mt-3 grid grid-cols-2 gap-[4%]">
        {[screen, '/apps/pastlight-home-screen.webp'].map((src) => (
          <div key={src} className="relative aspect-[0.46] overflow-hidden rounded-xl border border-white/15">
            <Image src={src} alt="" fill sizes="140px" className="object-cover" />
          </div>
        ))}
      </div>
    </div>
  );
}

const steps = [
  { title: 'You tell me the idea', text: 'We agree what the first version needs, and what can wait.', view: <Sketch />, works: false },
  { title: 'I design the screens', text: 'You see how it looks before I write the app.', view: <Design />, works: false },
  { title: 'I build it', text: 'One app for iPhone and Android, plus the server if it needs one.', view: <Build />, works: true },
  { title: 'I put it in the stores', text: 'I prepare the listing and take it through App Store and Google Play review.', view: <Store />, works: true },
];

export default function ProcessSection() {
  return (
    <section id="process" className="section overflow-hidden">
      <div className="shell">
        <h2 className="section-title max-w-[16ch]">How your app gets to the store.</h2>
        <ol className="mt-12 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 lg:gap-x-8 short:grid-cols-4">
          {steps.map((step) => (
            <li key={step.title} className="rise">
              <div aria-hidden={!step.works} className="device-crop">
                <div className="device">{step.view}</div>
              </div>
              <h3 className="mt-6 text-xl font-bold leading-tight md:text-2xl md:leading-tight">{step.title}</h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-line pt-8">
          <p className="text-2xl font-bold">Have an app in mind?</p>
          <a
            href="#contact"
            className="inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-7 font-semibold text-[#0b0c0f] transition-transform hover:scale-[1.03]"
          >
            Start a project
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
