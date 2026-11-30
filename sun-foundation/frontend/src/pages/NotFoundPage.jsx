import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({ title: 'Page Not Found' });
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-bold uppercase tracking-widest text-[#b97d1d]">404 Error</p>
      <h1 className="mt-2 text-3xl font-extrabold text-[#0f2942]">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-600 max-w-md">
        The page you are looking for does not exist or may have been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163b5f]"
      >
        <ArrowLeft className="h-4 w-4" /> Return to Home
      </Link>
    </div>
  );
}
