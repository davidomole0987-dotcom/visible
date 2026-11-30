import { redirect } from 'next/navigation';
// Old address for the landing page - it now lives at the root.
export default function Welcome() { redirect('/'); }
