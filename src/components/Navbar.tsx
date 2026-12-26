'use client';

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const navItems = [
  { name: 'Apps', href: '#apps' },
  { name: 'Reviews', href: '#reviews' },
  { name: 'How it works', href: '#process' },
  { name: 'About', href: '#about' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      // Clear while the 3D stage is pinned; solid as soon as anything scrolls under it.
      const stage = document.getElementById('home');
      setScrolled(window.scrollY > (stage ? stage.offsetHeight - window.innerHeight : 40));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const desktop = window.matchMedia('(min-width: 48rem)');
    const close = () => setOpen(false);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close();
    // The page behind stays put while the menu is open.
    root.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', close);
    return () => {
      root.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', close);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-background' : ''
      }`}
    >
      {open && (
        <div aria-hidden="true" onClick={() => setOpen(false)} className="fixed inset-0 -z-10 bg-black/70 md:hidden" />
      )}
      <nav aria-label="Main" className="shell bg-inherit">
        <div className="flex h-18 items-center justify-between short:h-14">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="inline-flex min-h-11 items-center text-white/85 transition-colors hover:text-white">
                {item.name}
              </a>
            ))}
            <a
              href="#contact"
              className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-[#0b0c0f] transition-colors hover:bg-white/85"
            >
              Contact
            </a>
          </div>
          <div className="flex items-center gap-3 md:hidden">
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-[#0b0c0f]"
            >
              Contact me
            </a>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="-mr-2 grid h-11 w-11 place-items-center"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
          </div>
        </div>
        <div id="mobile-nav" hidden={!open} className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto pb-6 md:hidden">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block border-t border-line py-3.5 text-xl font-semibold"
            >
              {item.name}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
