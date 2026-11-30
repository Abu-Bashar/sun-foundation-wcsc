import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, Briefcase, Mail } from 'lucide-react';
import { api } from '../services/api';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { EmptyState } from '../components/ui/EmptyState';

export function FacultyPage() {
  useDocumentMeta({
    title: 'Faculty & Trainers',
    description:
      'Meet the trainers, mentors, and academic faculty at Sun Foundation – World Class Skill Centre (WCSC).',
  });

  const [faculty, setFaculty] = useState([]);
  const [department, setDepartment] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/community/faculty')
      .then((res) => setFaculty(res.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const departments = ['All', ...new Set(faculty.map((f) => f.department))];
  const filtered =
    department === 'All' ? faculty : faculty.filter((f) => f.department === department);

  return (
    <div className="bg-slate-50 min-h-[75vh] py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
              Academic Mentors
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
              Faculty &amp; Skill Trainers
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Trainer profiles below include editable placeholder entries awaiting institutional verification.
            </p>
          </div>
          <div>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              aria-label="Filter faculty by department"
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#0f2942] focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner label="Loading faculty profiles..." />
          ) : filtered.length === 0 ? (
            <EmptyState title="No faculty profiles found" />
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {filtered.map((f) => (
                <article
                  key={f.id}
                  className="flex flex-col sm:flex-row gap-5 rounded-xl border border-slate-200 bg-white p-6"
                >
                  <img
                    src={f.photo_url || '/images/training-lab.jpg'}
                    alt={f.name}
                    loading="lazy"
                    className="h-28 w-28 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#175969]">{f.department}</span>
                      <VerificationBadge verified={f.is_verified} sampleLabel="Sample Profile" />
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[#0f2942]">{f.name}</h2>
                    <p className="text-xs font-medium text-slate-500">{f.designation}</p>

                    <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <Award className="h-3.5 w-3.5 text-[#b97d1d] shrink-0" />
                        <span><strong>Qualification:</strong> {f.qualification}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-[#b97d1d] shrink-0" />
                        <span><strong>Experience:</strong> {f.experience_years} Years</span>
                      </p>
                      {f.email && (
                        <p className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-[#b97d1d] shrink-0" />
                          <span>{f.email}</span>
                        </p>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.bio}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(f.specializations || []).map((sp) => (
                        <span
                          key={sp}
                          className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {sp}
                        </span>
                      ))}
                    </div>

                    {f.courses_taught && f.courses_taught.length > 0 && (
                      <div className="mt-4 border-t border-slate-100 pt-3">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                          <BookOpen className="h-3.5 w-3.5 text-[#0f2942]" /> Courses Taught:
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-2">
                          {f.courses_taught.map((c) => (
                            <Link
                              key={c.id}
                              to={`/courses/${c.slug}`}
                              className="text-xs font-medium text-[#0f2942] underline hover:text-[#163b5f]"
                            >
                              {c.title}
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
