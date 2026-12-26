import type { Metadata } from 'next';
import Link from 'next/link';
import { siteConfig } from '@/lib/site-config';

export const metadata: Metadata = { title: `Page not found | ${siteConfig.brand}` };

export default function NotFound() {
  return (
    <main id="main-content" className="contact flex min-h-svh items-center">
      <div className="shell py-20">
        <p className="text-xl font-bold tracking-tight">{siteConfig.brand}</p>
        <h1 className="section-title mt-8">This page does not exist.</h1>
        <p className="mt-5 max-w-[42ch] text-lg text-muted">The link may be old or mistyped. My apps and contact form are on the home page.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex min-h-13 items-center rounded-full bg-white px-7 font-semibold text-[#0b0c0f] transition-colors hover:bg-white/85">
            Go to the home page
          </Link>
          <Link href="/#contact" className="inline-flex min-h-13 items-center rounded-full border border-white/30 px-7 font-semibold transition-colors hover:bg-white/15">
            Contact me
          </Link>
        </div>
      </div>
    </main>
  );
}
