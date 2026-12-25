import Image from 'next/image';
import { skills } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';
import type { SkillCategory } from '@/types';

const groups: { title: string; categories: SkillCategory[] }[] = [
  { title: 'Mobile', categories: ['mobile'] },
  { title: 'Web', categories: ['frontend'] },
  { title: 'Backend and data', categories: ['backend', 'database'] },
  { title: 'AI', categories: ['ai'] },
  { title: 'Payments and ads', categories: ['payments'] },
  { title: 'Cloud and tools', categories: ['cloud', 'tools'] },
];

export default function AboutSection() {
  return (
    <section id="about" className="section pb-0">
      <div className="shell grid items-start gap-10 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-20">
        <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-3xl sm:sticky sm:top-28">
          <Image
            src="/sohaib-zahid.jpeg"
            alt={siteConfig.name}
            fill
            sizes="(max-width: 640px) 100vw, 384px"
            className="object-cover"
          />
        </div>
        <div>
          <h2 className="section-title">You talk to the person writing the code.</h2>
          <div className="mt-6 max-w-[58ch] space-y-4 text-lg text-muted">
            <p>
              I&apos;m Sohaib, a full stack developer in {siteConfig.location} and the founder of{' '}
              {siteConfig.brand}. I build with React Native, Next.js and Node.js, and add AI where it
              makes the app more useful.
            </p>
            <p>I studied Software Engineering at COMSATS University Islamabad, 2020 to 2024.</p>
          </div>
          <dl id="skills" className="mt-10 grid gap-x-10 gap-y-7 lg:grid-cols-2">
            {groups.map((group) => (
              <div key={group.title}>
                <dt className="font-bold">{group.title}</dt>
                <dd className="mt-1 text-muted">
                  {skills
                    .filter((skill) => group.categories.includes(skill.category))
                    .map((skill) => skill.label)
                    .join(', ')}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
