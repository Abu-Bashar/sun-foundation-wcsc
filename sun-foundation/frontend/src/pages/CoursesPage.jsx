import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Monitor, AlertCircle, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Pagination } from '../components/ui/Pagination';

export function CoursesPage() {
  useDocumentMeta({
    title: 'Courses & Programs',
    description:
      'Explore skill development and vocational training courses at Sun Foundation – World Class Skill Centre (WCSC).',
  });

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [mode, setMode] = useState('All');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams({
      page: String(page),
      limit: '9',
    });
    if (search.trim()) params.set('search', search.trim());
    if (category !== 'All') params.set('category', category);
    if (mode !== 'All') params.set('mode', mode);

    api
      .get(`/courses?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setCourses(res.data.items || []);
        setCategories(res.data.categories || []);
        setPagination(res.data.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, category, mode, page]);

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
            Academic Catalogue
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
            Courses &amp; Vocational Training Programs
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600">
            Browse skill development tracks offered through Sun Foundation – World Class Skill Centre (WCSC).
          </p>
        </div>

        {/* Sample program transparency banner */}
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertCircle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <p>
            <strong>Program Verification Notice:</strong> Courses marked{' '}
            <span className="font-semibold">“Sample Course”</span> are editable template programs demonstrating curriculum structure and are not official intakes until verified by the institute administrator.
          </p>
        </div>

        {/* Filter bar */}
        <div className="mt-8 grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:grid-cols-12">
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by course title, skill, or topic..."
              aria-label="Search courses"
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by category"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-3">
            <select
              value={mode}
              onChange={(e) => {
                setMode(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by training mode"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none"
            >
              <option value="All">All Modes</option>
              <option value="Offline">Offline (Campus)</option>
              <option value="Hybrid">Hybrid</option>
              <option value="Online">Online</option>
            </select>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Loading courses..." />
          ) : courses.length === 0 ? (
            <EmptyState
              title="No matching courses found"
              description="Try clearing your filters or searching with a broader keyword."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('All');
                    setMode('All');
                    setPage(1);
                  }}
                  className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white"
                >
                  Reset Filters
                </button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {courses.map((course) => (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white hover:shadow-md transition-shadow"
                  >
                    <div className="h-44 overflow-hidden bg-slate-100 relative">
                      <img
                        src={course.image_url || '/images/training-lab.jpg'}
                        alt={course.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-3 left-3">
                        <VerificationBadge verified={course.is_verified} sampleLabel="Sample Course" />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span className="font-semibold text-[#175969]">{course.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <Monitor className="h-3.5 w-3.5" /> {course.mode}
                        </span>
                      </div>

                      <h2 className="mt-2 text-lg font-bold text-[#0f2942] leading-snug">
                        <Link to={`/courses/${course.slug}`} className="hover:underline">
                          {course.title}
                        </Link>
                      </h2>

                      <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                        {course.short_description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {(course.tools_taught || []).slice(0, 3).map((tool) => (
                          <span
                            key={tool}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                          <Clock className="h-3.5 w-3.5" /> {course.duration}
                        </span>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/courses/${course.slug}`}
                            className="inline-flex items-center gap-1 font-semibold text-[#0f2942] hover:underline"
                          >
                            Details <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                          <Link
                            to={`/admissions?course=${encodeURIComponent(course.title)}&courseId=${course.id}`}
                            className="rounded-md bg-[#0f2942] px-3 py-1.5 font-semibold text-white hover:bg-[#163b5f]"
                          >
                            Apply Now
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <Pagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
