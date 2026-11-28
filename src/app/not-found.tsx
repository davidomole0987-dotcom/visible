import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="h-serif text-[120px] leading-none text-ink/15">404</p>
      <h1 className="h-serif text-[32px]">This page is out of stock.</h1>
      <Link href="/dashboard" className="mt-6 inline-block text-[13.5px] font-medium underline underline-offset-4">Back to Home</Link>
    </div>
  );
}
