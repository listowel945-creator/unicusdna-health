export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ud-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7C3AED" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
      {/* speech bubble = conversation */}
      <path d="M7 4h26a5 5 0 0 1 5 5v18a5 5 0 0 1-5 5H17l-8 6v-6H7a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z" fill="url(#ud-g)" />
      {/* double helix = science / individuality */}
      <path d="M8 18c4-8 8-8 12 0s8 8 12 0" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 18c4 8 8 8 12 0s8-8 12 0" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="2.6" strokeLinecap="round" />
      <g stroke="#fff" strokeOpacity=".8" strokeWidth="1.6" strokeLinecap="round">
        <path d="M12 14.2v7.6M16 13.6v8.8M24 13.6v8.8M28 14.2v7.6" />
      </g>
    </svg>
  );
}

export function Logo({ dark = true }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark />
      <span className={`text-xl font-extrabold tracking-tight ${dark ? "text-white" : "text-ink"}`}>
        unicus<span className={dark ? "text-pulse" : "text-helix"}>dna</span>
      </span>
    </span>
  );
}
