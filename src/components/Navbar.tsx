'use client';

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import Logo from './Logo';

const navItems = [
  { name: 'Apps', href: '#apps' },
  { name: 'Reviews', href: '#reviews' },
  { name: 'About', href: '#about' },
  { name: 'Experience', href: '#experience' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => {
      // Stay clear over the 3D stage; its own top edge is already dark.
      const stage = document.getElementById('home');
      setScrolled(window.scrollY > (stage ? stage.offsetHeight - 80 : 40));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || open ? 'bg-black/70 backdrop-blur-xl' : ''
      }`}
    >
      <nav aria-label="Main" className="shell">
        <div className="flex h-18 items-center justify-between">
          <Logo />
          <div className="hidden items-center gap-7 md:flex">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} className="text-white/85 transition-colors hover:text-white">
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
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="-mr-2 grid h-11 w-11 place-items-center md:hidden"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        <div id="mobile-nav" hidden={!open} className="pb-6 md:hidden">
          {[...navItems, { name: 'Contact', href: '#contact' }].map((item) => (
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
