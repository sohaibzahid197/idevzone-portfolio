export default function Logo() {
  return (
    <a href="#home" className="inline-flex min-h-11 items-center gap-2.5 text-xl font-bold">
      {/* Same drawing as the browser tab icon */}
      <svg viewBox="0 0 64 64" className="h-7 w-7 shrink-0 max-[359px]:hidden" aria-hidden="true">
        <rect width="64" height="64" rx="15" fill="#ffc94d" />
        <circle cx="32" cy="15" r="6.5" fill="#0b0c0f" />
        <rect x="22.5" y="26" width="19" height="29" rx="5" fill="#0b0c0f" />
        <rect x="26.5" y="30" width="11" height="18.5" rx="1.5" fill="#ffc94d" />
      </svg>
      iDevZone
    </a>
  );
}
