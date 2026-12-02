export function LogoMark() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
        <path
          d="M4 18v-4M9.5 18V6M15 18v-8M20.5 18v-3"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function LogoText() {
  return (
    <span className="truncate font-display text-sm font-semibold tracking-tight">
      FinTrack <span className="text-muted-foreground">Student</span>
    </span>
  );
}
