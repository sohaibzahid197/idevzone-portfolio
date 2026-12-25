'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import StoreLinks from '@/components/StoreLinks';
import { prefersReducedMotion } from '@/hooks/use-reduced-motion';
import { projects } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';

const HERO = { screen: 'timberlens', glow: '#4a5cff' };

// The apps the phone turns through, in order.
const showcase = [
  { id: 'miriver', glow: '#1f8fd6', line: 'Drivers report what is on the road. Everyone nearby sees it live.' },
  { id: 'santadrop', glow: '#e0283c', line: 'Share one link, draw names, and keep every match secret until gift day.' },
  { id: 'digitalzikr', glow: '#12a46f', line: 'Six tasbeeh devices drawn by code, each with its own sound and touch.' },
].map((item) => ({ ...item, project: projects.find((project) => project.id === item.id)! }));

const glows = [HERO.glow, ...showcase.map((item) => item.glow)];
const screens = [HERO.screen, ...showcase.map((item) => item.id)].map((id) => `/apps/${id}-screen.webp`);
const icons = projects.map((project) => `/apps/${project.id}-icon.webp`);

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [fallback, setFallback] = useState<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const text = textRef.current;
    if (!section || !stage || !canvas || !text) return;

    const still = prefersReducedMotion();
    const steps = Array.from(stage.querySelectorAll<HTMLElement>('[data-step]'));
    const colours = glows.map(toRgb);
    const last = steps.length ? showcase.length : 0;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let scene: import('@/components/phone-scene').PhoneScene | null = null;
    let progress = 0;
    let frame = 0;
    let previous = performance.now();
    let visible = true;
    let cancelled = false;

    const target = () => {
      const travel = section.offsetHeight - stage.offsetHeight;
      return Math.min(last, Math.max(0, (-section.getBoundingClientRect().top / travel) * last));
    };

    // Text and colour follow the same number as the phone.
    const paint = () => {
      for (const element of steps) {
        const distance = Number(element.dataset.step) - progress;
        const opacity = Math.min(1, Math.max(0, 1.6 - Math.abs(distance) * 4.2));
        element.style.opacity = String(opacity);
        element.style.visibility = opacity === 0 ? 'hidden' : 'visible';
        element.style.setProperty('--shift', still ? '0' : distance.toFixed(3));
      }
      const from = Math.min(last - 1, Math.floor(progress));
      const t = progress - from;
      const rgb = colours[from].map((value, i) => Math.round(value + (colours[from + 1][i] - value) * t));
      stage.style.setProperty('--glow', rgb.join(' '));
      stage.style.setProperty('--opening', Math.max(0, 1 - progress * 1.4).toFixed(3));
    };

    const tick = (now: number) => {
      frame = visible ? requestAnimationFrame(tick) : 0;
      // Time based, so the motion takes as long on a slow phone as on a fast one.
      const elapsed = Math.min(0.1, (now - previous) / 1000);
      previous = now;
      const ease = (speed: number) => 1 - Math.exp(-speed * elapsed);
      const goal = target();
      progress = still ? Math.round(goal) : progress + (goal - progress) * ease(8);
      if (Math.abs(goal - progress) < 0.0005) progress = goal;
      eased.x += (pointer.x - eased.x) * ease(4);
      eased.y += (pointer.y - eased.y) * ease(4);
      paint();
      if (scene) scene.render(progress, now / 1000, eased);
      else setFallback((shown) => (shown === null ? shown : Math.round(progress)));
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };

    const fit = () =>
      scene?.resize(stage.clientWidth, stage.clientHeight, text.getBoundingClientRect().bottom - stage.getBoundingClientRect().top);
    const resizeObserver = new ResizeObserver(fit);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });

    import('@/components/phone-scene')
      .then(({ createPhoneScene }) => {
        if (cancelled) return;
        const onReady = () => {
          canvas.style.opacity = '1';
        };
        scene = createPhoneScene({ canvas, screens, glows, icons, still, onReady });
        fit();
      })
      // No WebGL: show the same screens in a flat phone instead.
      .catch(() => !cancelled && setFallback(0));

    progress = target();
    resizeObserver.observe(stage);
    resizeObserver.observe(text);
    visibility.observe(section);
    window.addEventListener('pointermove', onPointer, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointer);
      scene?.dispose();
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="relative" style={{ height: `${(showcase.length + 1) * 115}svh` }}>
      {/* "See the apps" lands where the first app has settled. */}
      <span id="apps" className="absolute left-0" style={{ top: `${((showcase.length + 1) * 115 - 100) / showcase.length}svh`, scrollMarginTop: '-88px' }} />

      <div ref={stageRef} className="stage sticky top-0 h-svh overflow-hidden">
        {showcase.map((item, index) => (
          <p
            key={item.id}
            data-step={index + 1}
            aria-hidden="true"
            className="stage-name"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            {item.project.title.split(':')[0]}
          </p>
        ))}

        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000"
        />
        {fallback !== null && (
          <div className="absolute left-1/2 top-[42%] aspect-[0.472] h-[52%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[2.2rem] border-[7px] border-black ring-1 ring-white/30">
            <Image src={screens[fallback]} alt="" fill sizes="300px" className="object-cover" />
          </div>
        )}

        {/* Opening */}
        <div data-step="0" className="absolute inset-0">
          <div className="shell flex h-full flex-col pt-24 md:pt-28 wide:justify-center wide:pt-16">
            <h1 className="hero-title">
              {siteConfig.name} builds iPhone and Android apps.
            </h1>
            <p className="mt-4 max-w-[27rem] text-base text-white/80 md:mt-6 md:text-xl">
              I design them, code them and put them on the App Store and Google Play.
            </p>
            <div ref={textRef} className="mt-6 flex flex-wrap items-center gap-3 wide:mt-9">
              <a
                href="#contact"
                className="inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-5 sm:px-7 font-semibold text-[#0b0c0f] transition-transform hover:scale-[1.03]"
              >
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#apps"
                className="inline-flex min-h-13 items-center rounded-full border border-white/30 bg-black/50 px-5 sm:px-7 font-semibold transition-colors hover:bg-white/15"
              >
                See the apps
              </a>
              <a
                href={siteConfig.social.upwork}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden w-full items-center gap-2 pt-5 text-white/80 underline-offset-4 hover:underline wide:flex"
              >
                <Star className="h-4 w-4 fill-[#ffc94d] text-[#ffc94d]" aria-hidden="true" />
                5.0 on Upwork, Top Rated, 100% Job Success
              </a>
            </div>
          </div>
        </div>

        {/* One caption per app */}
        {showcase.map((item, index) => (
          <div
            key={item.id}
            data-step={index + 1}
            className="stage-caption absolute inset-x-0 bottom-0"
            style={{ opacity: 0, visibility: 'hidden' }}
          >
            <div className="shell flex flex-col gap-5 pb-8 wide:flex-row wide:items-end wide:justify-between wide:pb-14">
              <div className="flex max-w-[25rem] items-start gap-4">
                <Image src={`/apps/${item.id}-icon.webp`} alt="" width={56} height={56} className="h-14 w-14" />
                <div>
                  <h2 className="text-xl font-bold leading-tight">{item.project.title}</h2>
                  <p className="mt-1.5 text-white/80">{item.line}</p>
                </div>
              </div>
              <StoreLinks project={item.project} tone="dark" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
