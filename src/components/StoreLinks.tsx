import type { Project } from '@/types';

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M16.37 12.6c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.96.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74 1.38 0 1.77.74 2.98.72 1.23-.02 2.01-1.12 2.76-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.37-3.69zM14.1 5.86c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.66 1.37-.58.67-1.09 1.75-.96 2.79 1.02.08 2.05-.52 2.68-1.27z" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
      <path d="M5 3.2v17.6c0 .6.7 1 1.2.7l14.6-8.8c.5-.3.5-1.1 0-1.4L6.2 2.5C5.7 2.2 5 2.6 5 3.2z" />
    </svg>
  );
}

export default function StoreLinks({ project, tone }: { project: Project; tone: 'light' | 'dark' }) {
  const links = [
    { href: project.appStoreUrl, label: 'App Store', icon: <AppleIcon /> },
    { href: project.playStoreUrl, label: 'Google Play', icon: <PlayIcon /> },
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
          className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full px-5 text-sm font-semibold transition-colors ${colours}`}
        >
          {link.icon}
          {link.label}
        </a>
      ))}
    </div>
  );
}
