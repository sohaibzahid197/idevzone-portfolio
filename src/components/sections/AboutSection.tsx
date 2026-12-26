import Image from 'next/image';
import { siteConfig } from '@/lib/site-config';

// Said in a client's words; the full tool list stays in data.ts for search engines.
const groups = [
  { title: 'iPhone and Android apps', text: 'React Native, one codebase for both stores' },
  { title: 'Websites and admin panels', text: 'Next.js, React, TypeScript, Tailwind CSS' },
  { title: 'Servers and data', text: 'Node.js, Firebase, MongoDB, MySQL, AWS' },
  { title: 'AI features', text: 'OpenAI, working with photos and text' },
  { title: 'Ways to earn', text: 'In-app purchases, subscriptions, AdMob ads' },
];

const jobs = [
  { company: 'Upwork', role: 'Full stack developer, freelance', dates: 'Now' },
  { company: 'Dzine Media', role: 'Full stack mobile app developer', dates: 'Dec 2024 – now' },
  { company: 'Topsol Innovative Solutions', role: 'React Native developer', dates: 'Sep – Dec 2024' },
  { company: 'Sirovista', role: 'Frontend developer', dates: 'Jan 2023 – Dec 2024' },
];

export default function AboutSection() {
  return (
    <section id="about" className="section">
      <div className="shell grid items-start gap-6 sm:gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
        <div className="relative hidden aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl sm:sticky sm:top-28 sm:block">
          <Image
            src="/sohaib-zahid.jpeg"
            alt={siteConfig.name}
            fill
            sizes="384px"
            className="object-cover"
          />
        </div>
        <div>
          <div className="flex items-start gap-4">
            {/* On a phone the photo sits beside the heading */}
            <Image src="/sohaib-zahid.jpeg" alt="" width={88} height={110} className="mt-1 h-[6.875rem] w-22 shrink-0 rounded-2xl object-cover sm:hidden" />
            <h2 className="section-title">You talk to the person writing the code.</h2>
          </div>
          <div className="mt-6 max-w-[58ch] space-y-4 text-lg text-muted">
            <p>
              I&apos;m Sohaib, a full stack developer in {siteConfig.location} and the founder of{' '}
              {siteConfig.brand}. I build with React Native, Next.js and Node.js, and add AI where it
              makes the app more useful.
            </p>
            <p>I studied Software Engineering at COMSATS University Islamabad, 2020 to 2024.</p>
          </div>
          <h3 className="mt-12 text-2xl font-bold">Where I have worked</h3>
          <ul className="mt-4">
            {jobs.map((job) => (
              <li key={job.company} className="grid grid-cols-[1fr_auto] gap-x-6 border-t border-line py-3.5 lg:grid-cols-[1.1fr_1.2fr_10rem]">
                <span className="font-semibold">{job.company}</span>
                <span className="order-last col-span-2 text-muted lg:order-none lg:col-span-1">{job.role}</span>
                <span className="text-right tabular-nums text-muted">{job.dates}</span>
              </li>
            ))}
          </ul>
          <h3 className="mt-12 text-2xl font-bold">What I can build</h3>
          <dl id="skills" className="mt-5 grid gap-x-10 gap-y-6 lg:grid-cols-2">
            {groups.map((group) => (
              <div key={group.title}>
                <dt className="font-bold">{group.title}</dt>
                <dd className="mt-1 text-muted">{group.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
