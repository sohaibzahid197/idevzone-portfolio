'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Pointer, Star } from 'lucide-react';
import type { PhoneScene } from '@/components/phone-scene';
import StoreLinks from '@/components/StoreLinks';
import { liveAppCount, projects } from '@/lib/data';
import { siteConfig } from '@/lib/site-config';

const HERO = { id: 'timberlens', glow: '#c47426' };

// The apps the phone turns through, in order. `split` is where the big name
// parts around the phone; `tap` is what tapping the phone does.
const showcase = [
  {
    id: 'miriver',
    split: ['Mi', 'River'],
    glow: '#1f8fd6',
    line: 'Drivers report what is on the road and everyone nearby sees it live. The iPhone app is in Canada only.',
    tap: 'Tap the phone to report an accident',
  },
  {
    id: 'santadrop',
    split: ['Santa', 'Drop'],
    glow: '#e0283c',
    line: 'Share one link, draw names, and keep every match secret until gift day.',
    tap: 'Tap the phone to open it again',
  },
  {
    id: 'digitalzikr',
    split: ['Digital', 'Zikr'],
    glow: '#12a46f',
    line: 'A digital tasbeeh counter. Six designs, each with its own sound and touch.',
    tap: 'Tap the phone to count',
  },
].map((item) => ({ ...item, project: projects.find((project) => project.id === item.id)! }));

const apps = [HERO.id, ...showcase.map((item) => item.id)];
const glows = [HERO.glow, ...showcase.map((item) => item.glow)];
const icons = projects.map((project) => project.id);
const last = showcase.length;

/** Seconds without scrolling or pointing before the phone stops moving and drawing. */
const REST_AFTER = 8;

const toRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const tapRef = useRef<(step: number) => void>(() => undefined);
  // The flat phone shows first, and stays if 3D cannot run.
  const [live, setLive] = useState(false);
  const [flatApp, setFlatApp] = useState(0);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const text = textRef.current;
    if (!section || !stage || !canvas || !text) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const steps = Array.from(stage.querySelectorAll<HTMLElement>('[data-step]'));
    const colours = glows.map(toRgb);
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    const drag = { angle: 0, from: 0, startX: 0, id: -1, moved: false };
    let scene: PhoneScene | null = null;
    let progress = 0;
    let life = 1;
    let frame = 0;
    let previous = 0;
    let touched = performance.now();
    let visible = true;
    let cancelled = false;

    const target = () => {
      const travel = Math.max(1, section.offsetHeight - stage.offsetHeight);
      return Math.min(last, Math.max(0, (-section.getBoundingClientRect().top / travel) * last));
    };

    // Text and colour follow the same number as the phone.
    const paint = () => {
      for (const element of steps) {
        const distance = Number(element.dataset.step) - progress;
        const opacity = Math.min(1, Math.max(0, 1.6 - Math.abs(distance) * 4.2));
        // Faded steps stay in the tab order; focusing one scrolls to it.
        element.style.opacity = String(opacity);
        element.toggleAttribute('data-off', opacity < 0.5);
        element.style.setProperty('--shift', reduced.matches ? '0' : distance.toFixed(3));
      }
      const from = Math.min(last - 1, Math.floor(progress));
      const t = progress - from;
      const rgb = colours[from].map((value, i) => Math.round(value + (colours[from + 1][i] - value) * t));
      stage.style.setProperty('--glow', rgb.join(' '));
      stage.style.setProperty('--flood', reduced.matches ? '0' : Math.sin(t * Math.PI).toFixed(3));
      stage.style.setProperty('--opening', Math.max(0, 1 - progress * 1.4).toFixed(3));
      setFlatApp(Math.round(progress));
    };

    const tick = (now: number) => {
      // Time based, so the motion takes as long on a slow phone as on a fast one.
      const elapsed = previous ? Math.min(0.1, (now - previous) / 1000) : 0.016;
      previous = now;
      const still = reduced.matches;
      const ease = (speed: number) => 1 - Math.exp(-speed * elapsed);
      const settle = (value: number, goal: number, speed: number) => {
        const next = still ? goal : value + (goal - value) * ease(speed);
        return Math.abs(goal - next) < 0.0005 ? goal : next;
      };
      const goal = target();
      const restless = !still && now - touched < REST_AFTER * 1000;
      progress = settle(progress, still ? Math.round(goal) : goal, 8);
      life = settle(life, restless ? 1 : 0, 1.5);
      eased.x = settle(eased.x, still ? 0 : pointer.x, 4);
      eased.y = settle(eased.y, still ? 0 : pointer.y, 4);
      if (drag.id === -1) drag.angle = settle(drag.angle, 0, 4);
      paint();
      const playing =
        scene?.render({ progress, seconds: now / 1000, pointer: eased, drag: drag.angle, life, still }) ?? false;

      const moving =
        restless || playing || life > 0 || drag.angle !== 0 || drag.id !== -1 ||
        (!still && (progress !== goal || eased.x !== pointer.x || eased.y !== pointer.y));
      frame = visible && moving ? requestAnimationFrame(tick) : 0;
      if (!frame) previous = 0;
    };

    const wake = () => {
      touched = performance.now();
      if (visible && !frame) frame = requestAnimationFrame(tick);
    };

    const onPointer = (event: PointerEvent) => {
      if (event.pointerId === drag.id) {
        const distance = event.clientX - drag.startX;
        if (Math.abs(distance) > 8) drag.moved = true;
        if (drag.moved) drag.angle = drag.from + distance * 0.012;
        wake();
      }
      if (event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
      if (visible) wake();
    };
    const onDown = (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest('[data-phone]')) return;
      Object.assign(drag, { id: event.pointerId, startX: event.clientX, from: drag.angle, moved: false });
      wake();
    };
    const onUp = (event: PointerEvent) => {
      if (event.pointerId !== drag.id) return;
      drag.id = -1;
      // Unwind the short way round instead of spinning back through every turn.
      drag.angle -= Math.round(drag.angle / (Math.PI * 2)) * Math.PI * 2;
      wake();
    };
    tapRef.current = (step) => {
      if (drag.moved) {
        drag.moved = false;
        return;
      }
      scene?.tap(step, performance.now() / 1000);
      navigator.vibrate?.(12);
      setMessage(`${showcase[step - 1].project.title.split(':')[0]} responded`);
      wake();
    };

    // Tabbing to a store button inside a faded step brings that step into view.
    const onFocus = (event: FocusEvent) => {
      const step = (event.target as HTMLElement).closest<HTMLElement>('[data-step]')?.dataset.step;
      if (step === undefined || Math.abs(Number(step) - target()) < 0.3) return;
      const travel = section.offsetHeight - stage.offsetHeight;
      window.scrollTo({ top: section.offsetTop + (travel * Number(step)) / last });
    };

    const fit = () => {
      const bottom = text.offsetTop + text.offsetHeight;
      stage.style.setProperty('--text-end', `${bottom}px`);
      scene?.resize(stage.clientWidth, stage.clientHeight, bottom);
      wake();
    };
    const resizeObserver = new ResizeObserver(fit);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });

    const start = async () => {
      try {
        const { createPhoneScene } = await import('@/components/phone-scene');
        const created = await createPhoneScene({ canvas, apps, glows, icons });
        if (cancelled) {
          created.dispose();
          return;
        }
        scene = created;
        fit();
        setLive(true);
      } catch {
        setLive(false);
      }
    };
    // Phones drop the 3D context under memory pressure; fall back, then rebuild.
    const onLost = (event: Event) => {
      event.preventDefault();
      setLive(false);
      scene?.dispose();
      scene = null;
    };
    const onRestored = () => void start();

    progress = target();
    start();
    fit();
    resizeObserver.observe(stage);
    resizeObserver.observe(text);
    visibility.observe(section);
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    stage.addEventListener('pointerdown', onDown);
    stage.addEventListener('focusin', onFocus);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);
    reduced.addEventListener('change', wake);

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      visibility.disconnect();
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('focusin', onFocus);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      reduced.removeEventListener('change', wake);
      scene?.dispose();
    };
  }, []);

  return (
    <section id="home" ref={sectionRef} className="stage-track relative">
      {/* "See the apps" lands where the first app has settled. */}
      <span id="apps" className="stage-anchor absolute left-0" />

      <div ref={stageRef} className="stage sticky top-0 h-svh overflow-hidden">
        {showcase.map((item, index) => (
          <p key={item.id} data-step={index + 1} aria-hidden="true" className="stage-name" style={{ opacity: 0 }}>
            <span>{item.split[0]}</span>
            <span>{item.split[1]}</span>
          </p>
        ))}

        <div className={`flat-phone transition-opacity duration-500 ${live ? 'opacity-0' : ''}`} aria-hidden="true">
          <Image src={`/apps/${apps[flatApp]}-screen.webp`} alt="" fill sizes="340px" priority className="object-cover" />
        </div>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500 ${live ? '' : 'opacity-0'}`}
        />

        {/* Opening */}
        <div data-step="0" className="stage-step">
          <div data-phone className="phone-hit phone-hit-opening" />
          <div className="shell flex h-full flex-col pt-22 md:pt-26 wide:justify-center wide:pt-16 short:pt-14">
            <h1 className="hero-title">{siteConfig.name} builds iPhone and Android apps.</h1>
            <p className="mt-4 max-w-[29rem] text-base text-white/80 md:mt-6 md:text-xl wide:max-w-[min(29rem,42vw)] short:mt-3 short:text-base">
              {liveAppCount} are live today. I design them, code them and put them on the App Store and Google Play.
            </p>
            <div ref={textRef} className="mt-5 flex flex-wrap items-center gap-3 wide:mt-9 short:mt-4">
              <a
                href="#contact"
                className="inline-flex min-h-13 items-center gap-2 rounded-full bg-white px-5 short:min-h-11 font-semibold text-[#0b0c0f] transition-transform hover:scale-[1.03] sm:px-7"
              >
                Start a project
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#apps"
                className="inline-flex min-h-13 items-center rounded-full border short:min-h-11 border-white/30 bg-black/50 px-5 font-semibold transition-colors hover:bg-white/15 sm:px-7"
              >
                See the apps
              </a>
              <div className="basis-full wide:pt-4 short:pt-0">
                <a
                  href={siteConfig.social.upwork}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="-my-2.5 inline-flex min-h-11 items-center gap-2 py-2.5 text-sm text-white/85 underline-offset-4 hover:underline wide:text-base"
                >
                  <Star className="h-4 w-4 fill-[#ffc94d] text-[#ffc94d]" aria-hidden="true" />
                  5.0 on Upwork, Top Rated, 100% Job Success
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* One step per app */}
        {showcase.map((item, index) => (
          <div key={item.id} data-step={index + 1} data-off="" className="stage-step" style={{ opacity: 0 }}>
            <button
              type="button"
              data-phone
              hidden={!live}
              onClick={() => tapRef.current(index + 1)}
              aria-label={`${item.project.title.split(':')[0]} demo. ${item.tap}`}
              className="phone-hit"
            />
            <div className="stage-caption">
              <div className="shell flex flex-col gap-4 pb-6 wide:flex-row wide:items-end wide:justify-between wide:pb-14">
                <div className="stage-side flex items-start gap-4">
                  <Image src={`/apps/${item.id}-icon.webp`} alt="" width={56} height={56} className="app-icon h-14 w-14" />
                  <div>
                    <h2 className="text-xl font-bold leading-tight">
                      {/* Upright, the big name above the phone already says it */}
                      <span className="sr-only wide:not-sr-only">{item.project.title.split(': ')[0]}: </span>
                      {item.project.title.split(': ')[1]}
                    </h2>
                    <p className="stage-line mt-1.5 text-white/80">{item.line}</p>
                  </div>
                </div>
                <div className="stage-side wide:text-right">
                  <p className={`mb-3 items-center gap-2 text-sm font-medium text-white wide:justify-end ${live ? 'flex' : 'hidden'}`}>
                    <Pointer className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {item.tap}
                  </p>
                  <div className="wide:flex wide:justify-end">
                    <StoreLinks project={item.project} tone="dark" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
        <p className="sr-only" role="status">{message}</p>
      </div>
    </section>
  );
}
