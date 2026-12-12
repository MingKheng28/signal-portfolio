export default function Loading() {
  return (
    <div className="grid min-h-[70dvh] place-items-center pt-[68px]">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-10 w-10">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-25" />
          <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface)]">
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
          </span>
        </span>
        <span className="font-mono text-[11px] tracking-[0.2em] text-[var(--text-faint)] uppercase">
          Loading signal…
        </span>
      </div>
    </div>
  );
}
