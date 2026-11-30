import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Laptop,
  MapPin,
  Megaphone,
  Quote,
  Users,
} from 'lucide-react';
import { api } from '../services/api';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

const WHY_CHOOSE_ITEMS = [
  {
    icon: Laptop,
    title: 'Lab-Intensive Practical Learning',
    description:
      'Every curriculum emphasizes supervised studio and lab execution alongside structured conceptual foundations.',
  },
  {
    icon: Users,
    title: 'Practitioner-Led Mentorship',
    description:
      'Small cohorts guided by qualified trainers who review student code, analytics models, and design portfolios.',
  },
  {
    icon: CheckCircle2,
    title: 'Structured Assessments & Progress',
    description:
      'Transparent attendance tracking, milestone assignments, and competency evaluation inside the Student Portal.',
  },
  {
    icon: Briefcase,
    title: 'Career Counselling & Placement Cell',
    description:
      'Dedicated resume workshops, mock interviews, and verified employer interactions preparing graduates for industry roles.',
  },
];

export function HomePage() {
  useDocumentMeta({
    title: 'Home',
    description:
      'Sun Foundation – World Class Skill Centre (WCSC) in India. Industry-oriented vocational training, admissions, student portal, and career support.',
  });

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxImg, setLightboxImg] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/public/home')
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const about = data?.siteContent?.about_institution?.content || {};
  const aboutVerified = Boolean(data?.siteContent?.about_institution?.is_verified);
  const contact = data?.siteContent?.institution_contact?.content || {};
  const placementMetrics = data?.siteContent?.placement_metrics?.content || {};

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative bg-white border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-xs font-semibold text-[#0f2942]">
                <Compass className="h-3.5 w-3.5 text-[#b97d1d]" />
                Sun Foundation • World Class Skill Centre (WCSC)
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[#0f2942] sm:text-4xl lg:text-5xl leading-[1.15]">
                {about.heroHeadline || 'Practical Skill Education Built for Real Careers.'}
              </h1>

              <p className="text-base leading-relaxed text-slate-600 sm:text-lg max-w-xl">
                {about.heroSubheadline ||
                  'Sun Foundation – World Class Skill Centre (WCSC) delivers structured vocational training, modern lab infrastructure, and guided career pathways across India.'}
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-5 py-3 text-sm font-semibold text-white hover:bg-[#163b5f] transition-colors shadow-xs"
                >
                  Explore Courses
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/admissions"
                  className="inline-flex items-center gap-2 rounded-lg border border-[#0f2942] bg-white px-5 py-3 text-sm font-semibold text-[#0f2942] hover:bg-slate-50 transition-colors"
                >
                  Apply Now
                </Link>
                <Link
                  to="/portal/login"
                  className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-600 hover:text-[#0f2942]"
                >
                  Student Portal →
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 border-t border-slate-200 pt-6">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Focus</p>
                  <p className="mt-1 text-sm font-bold text-[#0f2942]">Vocational &amp; Tech</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Learning Model</p>
                  <p className="mt-1 text-sm font-bold text-[#0f2942]">Project &amp; Lab First</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Region</p>
                  <p className="mt-1 text-sm font-bold text-[#0f2942]">India</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm">
                <img
                  src="/images/hero-campus.jpg"
                  alt="Sun Foundation – World Class Skill Centre modern institutional campus lobby"
                  className="h-[340px] sm:h-[420px] w-full object-cover"
                />
              </div>
              <p className="mt-2.5 text-xs text-slate-500 text-right">
                Representative campus &amp; learning environment visual • Verified institutional photos manageable in Admin Gallery
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT THE INSTITUTION */}
      <section className="bg-slate-50 py-16 border-b border-slate-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                  About the Institution
                </span>
                <VerificationBadge verified={aboutVerified} sampleLabel="Editable Overview" />
              </div>
              <h2 className="text-2xl font-bold text-[#0f2942] sm:text-3xl">
                Bridging Classroom Foundations and Workplace Readiness
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                {about.aboutSunFoundation ||
                  'Sun Foundation is committed to accessible, structured vocational education in India. Through the World Class Skill Centre (WCSC), learners receive practical laboratory training and career guidance.'}
              </p>
              <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                {about.aboutWcsc ||
                  'WCSC programmes emphasize real-world projects, mentor feedback, and transparent academic progress tracking.'}
              </p>
              <div className="pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f2942] hover:underline"
                >
                  Read Mission, Vision &amp; Governance <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(placementMetrics.metrics || []).slice(0, 4).map((m, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <p className="text-xs font-medium text-slate-500">{m.label}</p>
                  <p className="mt-2 text-lg font-bold text-[#0f2942]">{m.value}</p>
                  <p className="mt-1 text-[11px] text-slate-400">{m.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner label="Loading programmes and institutional updates..." />
      ) : (
        <>
          {/* 3. FEATURED COURSES */}
          <section className="bg-white py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                    Skill Programmes
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#0f2942] sm:text-3xl">
                    Featured Courses &amp; Vocational Tracks
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 max-w-2xl">
                    Sample curricula below illustrate WCSC training pathways and remain editable until verified and published by the institute administrator.
                  </p>
                </div>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0f2942] hover:bg-slate-50 shrink-0"
                >
                  View All Courses <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {(data?.courses || []).map((course) => (
                  <article
                    key={course.id}
                    className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-md"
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
                          <Clock className="h-3.5 w-3.5" /> {course.duration}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-bold text-[#0f2942] leading-snug">
                        {course.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">
                        {course.short_description}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                        <Link
                          to={`/courses/${course.slug}`}
                          className="text-sm font-semibold text-[#0f2942] hover:underline"
                        >
                          Program Details →
                        </Link>
                        <Link
                          to={`/admissions?course=${encodeURIComponent(course.title)}&courseId=${course.id}`}
                          className="rounded-md bg-slate-100 px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-[#0f2942] hover:text-white transition-colors"
                        >
                          Apply
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </section>

          {/* 4. WHY CHOOSE WCSC */}
          <section className="bg-slate-50 py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                  Why Choose WCSC
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#0f2942] sm:text-3xl">
                  Designed Around Student Competency &amp; Employability
                </h2>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {WHY_CHOOSE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-slate-200 bg-white p-6"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f2942]/5 text-[#0f2942]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#0f2942]">{item.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 5. TRAINING FACILITIES, INDUSTRY-ORIENTED LEARNING & PLACEMENTS */}
          <section className="bg-white py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6 overflow-hidden rounded-xl border border-slate-200">
                  <img
                    src="/images/training-lab.jpg"
                    alt="Students learning in WCSC computer training laboratory"
                    loading="lazy"
                    className="h-80 w-full object-cover"
                  />
                </div>
                <div className="lg:col-span-6 space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#175969]">
                    <Building2 className="h-4 w-4" /> Infrastructure &amp; Training Labs
                  </span>
                  <h2 className="text-2xl font-bold text-[#0f2942] sm:text-3xl">
                    Purpose-Built Computer Labs &amp; Collaborative Studios
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                    Courses are structured around guided lab hours, modern workstation setups, collaborative project critique rooms, and digital learning resources accessible directly from the Student Portal.
                  </p>
                  <ul className="space-y-2 text-sm text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Dedicated IT, data analytics, and digital media studio workstations
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Industry-oriented assignments with trainer grading &amp; feedback
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                      Recorded attendance, timetables, and downloadable study materials
                    </li>
                  </ul>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-6 space-y-4 order-2 lg:order-1">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                    <Award className="h-4 w-4" /> Career Support &amp; Placement Cell
                  </span>
                  <h2 className="text-2xl font-bold text-[#0f2942] sm:text-3xl">
                    Structured Placement &amp; Career Readiness Support
                  </h2>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-600">
                    Our Career Development Cell prepares learners for internships, apprenticeships, and entry-level technical or creative positions through mock interviews, portfolio reviews, and recruiter listings.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <Link
                      to="/placements"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#163b5f]"
                    >
                      Explore Placements &amp; Openings <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      to="/faculty"
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Meet Our Trainers
                    </Link>
                  </div>
                </div>
                <div className="lg:col-span-6 overflow-hidden rounded-xl border border-slate-200 order-1 lg:order-2">
                  <img
                    src="/images/career-placement.jpg"
                    alt="Career counselling and portfolio review session at WCSC"
                    loading="lazy"
                    className="h-80 w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 6. LATEST ANNOUNCEMENTS & EVENTS */}
          <section className="bg-slate-50 py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                {/* Announcements */}
                <div className="lg:col-span-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                        Notice Board
                      </span>
                      <h2 className="mt-1 text-2xl font-bold text-[#0f2942]">
                        Latest Announcements
                      </h2>
                    </div>
                    <Link to="/news-events" className="text-sm font-semibold text-[#0f2942] hover:underline">
                      View all →
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {(data?.announcements || []).map((item) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-slate-200 bg-white p-5"
                      >
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0f2942]">
                            <Megaphone className="h-3.5 w-3.5 text-[#b97d1d]" />
                            {item.category}
                          </span>
                          <span>{new Date(item.published_at).toLocaleDateString('en-IN')}</span>
                        </div>
                        <h3 className="mt-2 text-base font-bold text-slate-900">{item.title}</h3>
                        <p className="mt-1.5 text-sm text-slate-600">{item.summary}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upcoming Events */}
                <div className="lg:col-span-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-widest text-[#175969]">
                        Campus Calendar
                      </span>
                      <h2 className="mt-1 text-2xl font-bold text-[#0f2942]">
                        Events &amp; Workshops
                      </h2>
                    </div>
                    <Link to="/news-events" className="text-sm font-semibold text-[#0f2942] hover:underline">
                      Full calendar →
                    </Link>
                  </div>

                  <div className="space-y-4">
                    {(data?.events || []).map((ev) => (
                      <div
                        key={ev.id}
                        className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4"
                      >
                        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-[#0f2942] text-white">
                          <span className="text-[11px] uppercase">
                            {new Date(ev.event_date).toLocaleString('en-US', { month: 'short' })}
                          </span>
                          <span className="text-lg font-bold leading-none">
                            {new Date(ev.event_date).getDate()}
                          </span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs font-semibold text-[#175969]">{ev.event_type}</span>
                          <h3 className="mt-0.5 text-base font-bold text-slate-900 truncate">
                            {ev.title}
                          </h3>
                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                            <Calendar className="h-3.5 w-3.5" />
                            {ev.location}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7. TESTIMONIALS & STUDENT STORIES */}
          <section className="bg-white py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="max-w-2xl mb-10">
                <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                  Voices &amp; Outcomes
                </span>
                <h2 className="mt-1 text-2xl font-bold text-[#0f2942] sm:text-3xl">
                  Student &amp; Guardian Perspectives
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  Sample testimonials can be replaced with verified alumni stories in the Admin Dashboard.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {(data?.testimonials || []).slice(0, 3).map((t) => (
                  <blockquote
                    key={t.id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <Quote className="h-6 w-6 text-[#b97d1d]" />
                        <VerificationBadge verified={t.is_verified} sampleLabel="Sample Story" />
                      </div>
                      <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                    </div>
                    <footer className="mt-5 border-t border-slate-200 pt-4">
                      <p className="text-sm font-bold text-[#0f2942]">{t.person_name}</p>
                      <p className="text-xs text-slate-500">{t.role_or_batch}</p>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </section>

          {/* 8. IMAGE GALLERY */}
          <section className="bg-slate-50 py-16 border-b border-slate-200">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between mb-8">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#175969]">
                    Campus Life
                  </span>
                  <h2 className="mt-1 text-2xl font-bold text-[#0f2942] sm:text-3xl">
                    Training Spaces &amp; Gallery
                  </h2>
                </div>
                <Link to="/news-events#gallery" className="text-sm font-semibold text-[#0f2942] hover:underline">
                  Full gallery →
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {(data?.gallery || []).slice(0, 4).map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setLightboxImg(img)}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-white text-left"
                  >
                    <img
                      src={img.image_url}
                      alt={img.title}
                      loading="lazy"
                      className="h-52 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="p-3.5">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#175969]">
                        {img.category}
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-slate-900 line-clamp-1">
                        {img.title}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* 9. CONTACT CTA SECTION */}
      <section className="bg-[#0f2942] text-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold sm:text-3xl">
                Ready to Begin Your Skill Journey at WCSC?
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Submit an online admission application, explore available training tracks, or connect with our counselling desk.
              </p>
              <p className="flex items-center gap-2 text-xs text-slate-300 pt-1">
                <MapPin className="h-4 w-4 text-amber-400 shrink-0" />
                {contact.addressLine1 || '[Editable Campus Address]'} • {contact.phone || '[Editable Phone]'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/admissions"
                className="rounded-lg bg-[#b97d1d] px-5 py-3 text-sm font-semibold text-white hover:bg-[#a66e17] transition-colors"
              >
                Apply for Admission
              </Link>
              <Link
                to="/contact"
                className="rounded-lg border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors"
              >
                Contact Institute
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxImg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4"
          onClick={() => setLightboxImg(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-w-3xl w-full rounded-xl bg-white overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={lightboxImg.image_url}
              alt={lightboxImg.title}
              className="max-h-[70vh] w-full object-contain bg-slate-900"
            />
            <div className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-bold text-slate-900">{lightboxImg.title}</p>
                {lightboxImg.caption && (
                  <p className="text-xs text-slate-600 mt-0.5">{lightboxImg.caption}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLightboxImg(null)}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
