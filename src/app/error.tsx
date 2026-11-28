'use client';
export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="h-serif text-[32px]">Something went wrong.</h1>
      <p className="mt-2 text-[13.5px] text-ink/55">{error.message}</p>
      <button onClick={reset} className="mt-6 rounded-[3px] bg-ink px-5 py-2.5 text-[13.5px] font-medium text-paper">Try again</button>
    </div>
  );
}
