"use client";

/** Kosz z pytaniem: usunięcia w panelu nie da się cofnąć. */
export default function Usun({
  akcja,
  nazwa,
  tekst,
}: {
  akcja: () => Promise<void>;
  nazwa: string;
  tekst?: string;
}) {
  return (
    <form
      action={akcja}
      onSubmit={(e) => {
        if (!window.confirm(`Usunąć: ${nazwa}? Tego nie da się cofnąć.`)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        aria-label={`Usuń: ${nazwa}`}
        className={
          tekst
            ? "min-h-11 cursor-pointer text-sm text-red-700 underline underline-offset-4"
            : "flex size-9 cursor-pointer items-center justify-center text-black/45 transition-colors hover:text-red-700"
        }
      >
        {tekst ?? (
          <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        )}
      </button>
    </form>
  );
}
