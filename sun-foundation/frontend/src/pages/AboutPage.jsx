import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, CheckCircle2, Compass, GraduationCap, Layers, Target, Users } from 'lucide-react';
import { api } from '../services/api';
import { useSiteContent } from '../context/SiteContentContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';

export function AboutPage() {
  useDocumentMeta({
    title: 'About Us',
    description:
      'Learn about Sun Foundation and World Class Skill Centre (WCSC): mission, vision, educational philosophy, infrastructure, training methodology, and leadership.',
  });

  const { contentByKey } = useSiteContent();
  const [faculty, setFaculty] = useState([]);

  useEffect(() => {
    api
      .get('/community/faculty')
      .then((res) => setFaculty(res.data || []))
      .catch(() => {});
  }, []);

  const aboutSec = contentByKey.about_institution;
  const about = aboutSec?.content || {};
  const history = contentByKey.history_milestones?.content?.milestones || [];

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="border-b border-slate-200 bg-slate-50 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 mb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
              Institutional Overview
            </span>
            <VerificationBadge verified={Boolean(aboutSec?.is_verified)} sampleLabel="Editable Institutional Content" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
            About Sun Foundation &amp; World Class Skill Centre (WCSC)
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-600">
            {about.aboutSunFoundation ||
              'Sun Foundation is dedicated to empowering learners in India through accessible, quality-focused skill education.'}
          </p>
        </div>
      </section>

      {/* About Sun Foundation vs WCSC */}
      <section className="py-14 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-7 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f2942] text-white">
              <Compass className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0f2942]">Sun Foundation</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {about.aboutSunFoundation}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-7 space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#175969] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-bold text-[#0f2942]">World Class Skill Centre (WCSC)</h2>
            <p className="text-sm leading-relaxed text-slate-600">
              {about.aboutWcsc}
            </p>
          </div>
        </div>
      </section>

      {/* Mission, Vision, Philosophy & Objectives */}
      <section className="py-14 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
                <Target className="h-5 w-5 text-[#b97d1d]" /> Our Mission
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{about.mission}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-7">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
                <Layers className="h-5 w-5 text-[#175969]" /> Our Vision
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{about.vision}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-7">
              <h2 className="text-lg font-bold text-[#0f2942]">Core Institutional Objectives</h2>
              <ul className="mt-4 space-y-3">
                {(about.objectives || []).map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-7 space-y-4">
              <h2 className="text-lg font-bold text-[#0f2942]">Educational Philosophy &amp; Training Methodology</h2>
              <p className="text-sm leading-relaxed text-slate-600">
                {about.educationalPhilosophy}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-xs font-bold text-[#0f2942]">1. Concept &amp; Demonstration</p>
                  <p className="mt-1 text-xs text-slate-600">Structured classroom modules led by subject practitioners.</p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-xs font-bold text-[#0f2942]">2. Supervised Lab Practice</p>
                  <p className="mt-1 text-xs text-slate-600">Hands-on tool execution with trainer troubleshooting.</p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-xs font-bold text-[#0f2942]">3. Project &amp; Assessment</p>
                  <p className="mt-1 text-xs text-slate-600">Evaluated assignments and real-world capstone briefs.</p>
                </div>
                <div className="rounded-lg bg-slate-50 border border-slate-200 p-3.5">
                  <p className="text-xs font-bold text-[#0f2942]">4. Workplace Readiness</p>
                  <p className="mt-1 text-xs text-slate-600">Portfolio polishing, communication, and placement guidance.</p>
                </div>
              </div>
            </div>
          </div>

          {about.affiliationsNotice && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
              <strong>Affiliations &amp; Certification Transparency:</strong> {about.affiliationsNotice}
            </div>
          )}
        </div>
      </section>

      {/* Infrastructure & Industry Connections */}
      <section className="py-14 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 overflow-hidden rounded-xl border border-slate-200">
            <img
              src="/images/design-studio.jpg"
              alt="WCSC collaborative design and media studio"
              loading="lazy"
              className="h-80 w-full object-cover"
            />
          </div>
          <div className="lg:col-span-6 space-y-4">
            <h2 className="flex items-center gap-2 text-2xl font-bold text-[#0f2942]">
              <Building2 className="h-6 w-6 text-[#b97d1d]" /> Infrastructure, Facilities &amp; Industry Connections
            </h2>
            <p className="text-sm leading-relaxed text-slate-600">
              WCSC learning spaces combine computer engineering labs, creative design studios, seminar rooms, and a career counselling desk. Curricula are periodically reviewed alongside employer feedback to ensure software tools and workflows reflect current workplace practices.
            </p>
            <div className="flex gap-3 pt-2">
              <Link
                to="/courses"
                className="rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163b5f]"
              >
                Explore Programmes
              </Link>
              <Link
                to="/placements"
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Industry &amp; Placements
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Faculty & Management Preview */}
      <section className="py-14 bg-slate-50 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-[#0f2942]">
                <Users className="h-6 w-6 text-[#175969]" /> Faculty &amp; Academic Leadership
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Sample profiles below are editable by the institute administrator.
              </p>
            </div>
            <Link to="/faculty" className="text-sm font-semibold text-[#0f2942] hover:underline">
              View All Faculty →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {faculty.slice(0, 4).map((f) => (
              <div key={f.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-semibold text-[#175969]">{f.department}</p>
                <h3 className="mt-1 text-base font-bold text-[#0f2942]">{f.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{f.designation}</p>
                <p className="mt-3 text-xs text-slate-600">{f.qualification}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* History & Milestones */}
      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-[#0f2942] text-center mb-8">
            History &amp; Institutional Milestones
          </h2>
          <div className="space-y-4">
            {history.map((m, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row gap-4 rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <span className="inline-flex h-fit items-center rounded-md bg-[#0f2942] px-3 py-1 text-xs font-bold text-white shrink-0">
                  {m.year}
                </span>
                <div>
                  <h3 className="text-base font-bold text-[#0f2942]">{m.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{m.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
