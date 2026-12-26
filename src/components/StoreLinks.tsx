import { ArrowUpRight } from 'lucide-react';
import type { Project } from '@/types';

export default function StoreLinks({ project, tone }: { project: Project; tone: 'light' | 'dark' }) {
  const links = [
    { href: project.appStoreUrl, label: 'App Store' },
    { href: project.playStoreUrl, label: 'Google Play' },
  ].filter((link) => link.href);
  if (links.length === 0) return null;

  const colours =
    tone === 'light'
      ? 'bg-[#17191b] text-white hover:bg-black'
      : 'bg-white text-[#17191b] hover:bg-white/85';

  return (
    <div className="flex flex-wrap gap-2.5">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${project.title} on ${link.label} (opens in a new tab)`}
          className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 min-[360px]:px-5 text-sm font-semibold transition-colors ${colours}`}
        >
          {link.label}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
