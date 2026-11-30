import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Briefcase, Building, CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { api } from '../services/api';
import { useSiteContent } from '../context/SiteContentContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function PlacementsPage() {
  useDocumentMeta({
    title: 'Placements & Careers',
    description:
      'Career counselling, placement support, internship opportunities, and verified recruiter updates at Sun Foundation – World Class Skill Centre.',
  });

  const { contentByKey } = useSiteContent();
  const { user } = useAuth();
  const toast = useToast();

  const [placements, setPlacements] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/community/placements'), api.get('/community/testimonials')])
      .then(([pRes, tRes]) => {
        setPlacements(pRes.data || []);
        setTestimonials(tRes.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const metricsSection = contentByKey.placement_metrics;
  const metrics = metricsSection?.content?.metrics || [];
  const metricsVerified = Boolean(metricsSection?.is_verified);

  const filtered =
    typeFilter === 'All'
      ? placements
      : placements.filter((p) => p.opportunity_type === typeFilter);

  const handleQuickApply = async (placementId) => {
    try {
      await api.post(`/student/placements/${placementId}/apply`, {
        coverNote: 'Applied via WCSC Placements & Careers directory.',
      });
      toast.success('Application submitted to the Placement Cell!');
    } catch (err) {
      toast.error(err.message || 'Unable to apply.');
    }
  };

  return (
    <div className="bg-slate-50 pb-16">
      {/* Header */}
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                Career Development Cell
              </span>
              <VerificationBadge verified={metricsVerified} sampleLabel="Metrics Awaiting Verification" />
            </div>
            <h1 className="text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
              Placements, Internships &amp; Career Support
            </h1>
            <p className="text-sm sm:text-base leading-relaxed text-slate-600">
              WCSC supports students with structured career counselling, technical interview clinics, employer outreach, and verified placement listings.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/contact"
                className="rounded-lg bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163b5f]"
              >
                Partner With Us (Hiring Partners)
              </Link>
              <Link
                to="/portal/login"
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Student Portal Login
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 overflow-hidden rounded-xl border border-slate-200">
            <img
              src="/images/career-placement.jpg"
              alt="Career counselling and placement mentoring"
              className="h-64 w-full object-cover"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 space-y-12">
        {/* Placement Statistics Transparency Box */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#0f2942]">Placement Statistics</h2>
            <VerificationBadge verified={metricsVerified} sampleLabel="Unverified Placeholder" />
          </div>
          {!metricsVerified && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <p>
                No placement rates or employer totals are fabricated. Only audited figures entered and verified by an Administrator in the CMS are shown as verified statistics.
              </p>
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m, i) => (
              <div key={i} className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">{m.label}</p>
                <p className="mt-2 text-lg font-bold text-[#0f2942]">{m.value}</p>
                <p className="mt-1 text-[11px] text-slate-400">{m.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Support Pillars */}
        <section className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <Users className="h-6 w-6 text-[#0f2942]" />
            <h3 className="mt-3 text-base font-bold text-[#0f2942]">Career Counselling</h3>
            <p className="mt-2 text-sm text-slate-600">
              Individual guidance aligning student aptitude, project portfolios, and target industry tracks.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <CheckCircle2 className="h-6 w-6 text-[#175969]" />
            <h3 className="mt-3 text-base font-bold text-[#0f2942]">Interview &amp; Resume Clinics</h3>
            <p className="mt-2 text-sm text-slate-600">
              Mock technical and HR interviews, portfolio audits, and workplace communication workshops.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <ShieldCheck className="h-6 w-6 text-[#b97d1d]" />
            <h3 className="mt-3 text-base font-bold text-[#0f2942]">Industry Collaborations</h3>
            <p className="mt-2 text-sm text-slate-600">
              Structured internships, apprenticeships, and recruiter interactions coordinated by the Placement Cell.
            </p>
          </div>
        </section>

        {/* Open Opportunities */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-[#0f2942]">
                Job Openings, Internships &amp; Apprenticeships
              </h2>
              <p className="text-sm text-slate-600">
                Sample listings await verification by the Placement Administrator.
              </p>
            </div>
            <div className="flex gap-2">
              {['All', 'Full-Time', 'Internship', 'Apprenticeship'].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTypeFilter(t)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold border transition-colors ${
                    typeFilter === t
                      ? 'border-[#0f2942] bg-[#0f2942] text-white'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading opportunities..." />
          ) : (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {filtered.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#175969]">
                        {p.opportunity_type}
                      </span>
                      <VerificationBadge verified={p.is_verified} sampleLabel="Sample Opening" />
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-[#0f2942]">{p.title}</h3>
                    <div className="mt-1.5 flex flex-wrap gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Building className="h-3.5 w-3.5" /> {p.company_name}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {p.location}
                      </span>
                      {p.package_or_stipend && (
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5" /> {p.package_or_stipend}
                        </span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-slate-600">{p.description}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      <strong>Eligibility:</strong> {p.eligibility}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {(p.skills_required || []).map((sk) => (
                        <span
                          key={sk}
                          className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <span className="text-xs text-slate-500">
                      {p.application_deadline
                        ? `Deadline: ${new Date(p.application_deadline).toLocaleDateString('en-IN')}`
                        : 'Open until filled'}
                    </span>
                    {user?.role === 'student' ? (
                      <button
                        type="button"
                        onClick={() => handleQuickApply(p.id)}
                        className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163b5f]"
                      >
                        Apply via Student Account
                      </button>
                    ) : (
                      <Link
                        to="/portal/login"
                        className="rounded-lg border border-[#0f2942] px-3.5 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-50"
                      >
                        Student Login to Apply
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Success Stories */}
        <section>
          <h2 className="text-xl font-bold text-[#0f2942] mb-4">Student Success Stories</h2>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {testimonials.slice(0, 3).map((t) => (
              <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <VerificationBadge verified={t.is_verified} sampleLabel="Sample Story" />
                <p className="mt-3 text-sm text-slate-600">“{t.quote}”</p>
                <p className="mt-4 text-sm font-bold text-[#0f2942]">{t.person_name}</p>
                <p className="text-xs text-slate-500">{t.role_or_batch}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
