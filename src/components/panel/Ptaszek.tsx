/** Kwadrat do odhaczania; działa jako zwykły formularz, bez JavaScriptu. */
export default function Ptaszek({
  akcja,
  zaznaczony,
  opis,
}: {
  akcja: () => Promise<void>;
  zaznaczony: boolean;
  opis: string;
}) {
  return (
    <form action={akcja} className="flex">
      <button
        type="submit"
        aria-pressed={zaznaczony}
        aria-label={opis}
        title={opis}
        className={`flex size-7 cursor-pointer items-center justify-center rounded border transition-colors ${
          zaznaczony ? "border-lime bg-lime text-lime-ink" : "border-black/35 bg-white hover:border-ink"
        }`}
      >
        {zaznaczony && (
          <svg aria-hidden width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="M5 13l4 4L19 7" />
          </svg>
        )}
      </button>
    </form>
  );
}
