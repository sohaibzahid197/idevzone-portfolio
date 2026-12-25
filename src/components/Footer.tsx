import Logo from './Logo';
import { siteConfig } from '@/lib/site-config';

const links = [
  { name: 'Upwork', href: siteConfig.social.upwork },
  { name: 'LinkedIn', href: siteConfig.social.linkedin },
  { name: 'GitHub', href: siteConfig.social.github },
  { name: 'WhatsApp', href: siteConfig.social.whatsapp },
];

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="shell flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-1 text-sm text-muted">
            &copy; {new Date().getFullYear()} {siteConfig.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-7 gap-y-2">
          {links.map((link) => (
            <a
              key={link.name}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center text-muted transition-colors hover:text-white"
            >
              {link.name}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
