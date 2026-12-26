'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { useRef, useState } from 'react';

const badge =
  'pointer-events-none absolute top-[3.6%] flex h-[6%] min-h-4 items-center rounded-full px-[3%] font-mono text-[clamp(9px,4.6cqw,11px)] font-semibold tracking-wide';

/** PastLight's before and after slider, working. The two photos are made for this demo. */
export default function CompareSlider({ className = '' }: { className?: string }) {
  /** How much of the old photo shows, from the left, in percent. */
  const [old, setOld] = useState(45);
  const [used, setUsed] = useState(false);
  /** Where the press began, and whether it has become a drag. */
  const press = useRef<{ x: number; y: number; drag: boolean } | null>(null);

  const move = (value: number) => {
    setOld(Math.min(100, Math.max(0, Math.round(value))));
    setUsed(true);
  };

  const follow = (event: React.MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    move(((event.clientX - box.left) / box.width) * 100);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const next: Record<string, number> = {
      ArrowLeft: old - 5,
      ArrowDown: old - 5,
      ArrowRight: old + 5,
      ArrowUp: old + 5,
      PageDown: old - 20,
      PageUp: old + 20,
      Home: 0,
      End: 100,
    };
    if (!(event.key in next)) return;
    event.preventDefault();
    move(next[event.key]);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Demo: compare the old photo with the restored one"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={old}
      aria-valuetext={`${old}% old photo, ${100 - old}% restored`}
      onKeyDown={onKeyDown}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        const mouse = event.pointerType === 'mouse';
        press.current = { x: event.clientX, y: event.clientY, drag: mouse };
        event.currentTarget.setPointerCapture(event.pointerId);
        if (mouse) follow(event);
      }}
      onPointerMove={(event) => {
        const start = press.current;
        if (!start) return;
        // A finger may be scrolling the page, so it only counts once it moves sideways
        const across = Math.abs(event.clientX - start.x);
        if (!start.drag) start.drag = across > 5 && across > Math.abs(event.clientY - start.y);
        if (start.drag) follow(event);
      }}
      onPointerUp={() => (press.current = null)}
      onPointerCancel={() => (press.current = null)}
      onClick={follow}
      className={`cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[8%/6.3%] bg-[#0b0a09] focus-visible:-outline-offset-3 ${className}`}
    >
      <Image src="/apps/pastlight-demo-after.webp" alt="" fill sizes="280px" draggable={false} className="object-cover" />
      <Image
        src="/apps/pastlight-demo-before.webp"
        alt=""
        fill
        sizes="280px"
        draggable={false}
        className="object-cover"
        style={{ clipPath: `inset(0 ${100 - old}% 0 0)` }}
      />
      <span aria-hidden="true" className={`${badge} left-[5%] bg-[#57534a] text-white`}>BEFORE</span>
      <span aria-hidden="true" className={`${badge} right-[5%] bg-[#ee9a3a] text-[#0b0c0f]`}>AFTER</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 z-1 top-[14.5%] sm:top-[13%] -translate-x-1/2 whitespace-nowrap rounded bg-[#ffc94d] px-1.5 text-[clamp(10px,4.6cqw,12px)] font-semibold leading-5 text-[#0b0c0f]"
      >
        {used ? 'Demo' : 'Demo: drag me'}
      </span>
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-[#fbf8ef]" style={{ left: `${old}%` }}>
        {/* Higher on a phone, where the lower part of the screen fades out */}
        <span className="absolute left-1/2 top-[39%] flex h-[clamp(30px,12.5cqw,42px)] w-[clamp(30px,12.5cqw,42px)] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#fbf8ef] text-[#0b0c0f] shadow-lg sm:top-1/2">
          <ChevronLeft className="-mr-1 h-[45%] w-[45%]" />
          <ChevronRight className="-ml-1 h-[45%] w-[45%]" />
        </span>
      </span>
    </div>
  );
}
