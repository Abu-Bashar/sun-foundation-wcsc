import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, BookOpen, Users, Calendar, Bell, Briefcase } from 'lucide-react';
import { api } from '../../services/api';

export function GlobalSearchModal({ open, onClose }) {
  const [queryText, setQueryText] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = queryText.trim();
    if (trimmed.length < 2) {
      setResults(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/public/search?q=${encodeURIComponent(trimmed)}`);
        setResults(res.data);
      } catch {
        setResults(null);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [queryText, open]);

  if (!open) return null;

  const hasAny =
    results &&
    (results.courses.length ||
      results.faculty.length ||
      results.events.length ||
      results.announcements.length ||
      results.placements.length);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-20 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Global website search"
    >
      <div
        className="w-full max-w-2xl rounded-xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
          <Search className="h-5 w-5 text-slate-400 shrink-0" />
          <input
            type="search"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search courses, faculty, announcements, events, or placements..."
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close search"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[65vh] overflow-y-auto p-4">
          {queryText.trim().length < 2 && (
            <p className="text-sm text-slate-500 py-6 text-center">
              Type at least 2 characters to search across Sun Foundation – WCSC programs and updates.
            </p>
          )}
          {loading && <p className="text-sm text-slate-500 py-6 text-center">Searching...</p>}
          {!loading && results && !hasAny && (
            <p className="text-sm text-slate-500 py-6 text-center">
              No matching records found for “{queryText}”.
            </p>
          )}

          {!loading && results && hasAny > 0 && (
            <div className="space-y-5">
              {results.courses.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    <BookOpen className="h-3.5 w-3.5" /> Courses & Programs
                  </h4>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {results.courses.map((c) => (
                      <li key={c.id}>
                        <Link
                          to={`/courses/${c.slug}`}
                          onClick={onClose}
                          className="flex items-center justify-between px-3 py-2.5 hover:bg-slate-50"
                        >
                          <div>
                            <p className="text-sm font-medium text-slate-900">{c.title}</p>
                            <p className="text-xs text-slate-500">{c.category} • {c.duration}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.faculty.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    <Users className="h-3.5 w-3.5" /> Faculty & Trainers
                  </h4>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {results.faculty.map((f) => (
                      <li key={f.id}>
                        <Link
                          to="/faculty"
                          onClick={onClose}
                          className="block px-3 py-2.5 hover:bg-slate-50"
                        >
                          <p className="text-sm font-medium text-slate-900">{f.name}</p>
                          <p className="text-xs text-slate-500">{f.designation} • {f.department}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.events.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    <Calendar className="h-3.5 w-3.5" /> Events & Workshops
                  </h4>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {results.events.map((ev) => (
                      <li key={ev.id}>
                        <Link
                          to="/news-events"
                          onClick={onClose}
                          className="block px-3 py-2.5 hover:bg-slate-50"
                        >
                          <p className="text-sm font-medium text-slate-900">{ev.title}</p>
                          <p className="text-xs text-slate-500">{ev.event_type} • {ev.location}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.announcements.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    <Bell className="h-3.5 w-3.5" /> Announcements
                  </h4>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {results.announcements.map((a) => (
                      <li key={a.id}>
                        <Link
                          to="/news-events"
                          onClick={onClose}
                          className="block px-3 py-2.5 hover:bg-slate-50"
                        >
                          <p className="text-sm font-medium text-slate-900">{a.title}</p>
                          <p className="text-xs text-slate-500 line-clamp-1">{a.summary}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {results.placements.length > 0 && (
                <div>
                  <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    <Briefcase className="h-3.5 w-3.5" /> Placements & Careers
                  </h4>
                  <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                    {results.placements.map((p) => (
                      <li key={p.id}>
                        <Link
                          to="/placements"
                          onClick={onClose}
                          className="block px-3 py-2.5 hover:bg-slate-50"
                        >
                          <p className="text-sm font-medium text-slate-900">{p.title}</p>
                          <p className="text-xs text-slate-500">{p.company_name} • {p.opportunity_type}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
