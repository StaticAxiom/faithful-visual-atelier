export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden>
      <rect x="1" y="1" width="30" height="30" rx="2" stroke="currentColor" strokeOpacity="0.4" />
      <path
        d="M8 16c0-2.5 1.8-4 3.8-4 3.6 0 4.8 8 8.4 8 2 0 3.8-1.5 3.8-4s-1.8-4-3.8-4c-3.6 0-4.8 8-8.4 8-2 0-3.8-1.5-3.8-4Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
    </svg>
  );
}
