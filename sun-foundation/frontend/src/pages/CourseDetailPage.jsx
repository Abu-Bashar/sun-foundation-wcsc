import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  Monitor,
  User,
  Wrench,
} from 'lucide-react';
import { api } from '../services/api';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { VerificationBadge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export function CourseDetailPage() {
  const { slug } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useDocumentMeta({
    title: course ? course.title : 'Course Details',
    description: course?.short_description || 'Course curriculum and batch details at Sun Foundation WCSC.',
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/courses/${slug}`)
      .then((res) => {
        if (active) setCourse(res.data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Course not found.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <LoadingSpinner label="Loading course curriculum..." />;

  if (error || !course) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Course Not Found</h1>
        <p className="mt-2 text-sm text-slate-600">{error}</p>
        <Link
          to="/courses"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0f2942] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 pb-16">
      {/* Hero Banner */}
      <section className="border-b border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0f2942] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> All Courses &amp; Programs
          </Link>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-[#175969]">
                  {course.category}
                </span>
                <VerificationBadge verified={course.is_verified} sampleLabel="Sample Course — Pending Verification" />
              </div>

              <h1 className="text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
                {course.title}
              </h1>
              <p className="text-base leading-relaxed text-slate-600">
                {course.description}
              </p>

              <div className="flex flex-wrap gap-6 pt-2 text-sm text-slate-700">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#b97d1d]" />
                  <span><strong>Duration:</strong> {course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-[#b97d1d]" />
                  <span><strong>Mode:</strong> {course.mode}</span>
                </div>
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[#b97d1d]" />
                  <span><strong>Eligibility:</strong> {course.eligibility}</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-4">
              <img
                src={course.image_url || '/images/training-lab.jpg'}
                alt={course.title}
                className="h-44 w-full rounded-lg object-cover border border-slate-200"
              />
              <Link
                to={`/admissions?course=${encodeURIComponent(course.title)}&courseId=${course.id}`}
                className="block w-full rounded-lg bg-[#0f2942] py-3 text-center text-sm font-semibold text-white hover:bg-[#163b5f] transition-colors"
              >
                Apply Now for This Program
              </Link>
              <Link
                to="/contact"
                className="block w-full rounded-lg border border-slate-300 bg-white py-2.5 text-center text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Request Counselling
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Details */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8 space-y-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#0f2942]">Skills Covered</h2>
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(course.skills_covered || []).map((skill) => (
                <div key={skill} className="flex items-start gap-2 text-sm text-slate-700">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{skill}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-[#0f2942]">Learning Outcomes</h2>
            <ul className="mt-4 space-y-2.5">
              {(course.learning_outcomes || []).map((outcome) => (
                <li key={outcome} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#b97d1d] shrink-0" />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0f2942]">
                <Wrench className="h-4 w-4 text-[#175969]" /> Software &amp; Tools Taught
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(course.tools_taught || []).map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="flex items-center gap-2 text-base font-bold text-[#0f2942]">
                <Briefcase className="h-4 w-4 text-[#b97d1d]" /> Career Opportunities
              </h2>
              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {(course.career_opportunities || []).map((role) => (
                  <li key={role} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#0f2942]" />
                    {role}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Available Batches */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
              <Calendar className="h-5 w-5 text-[#175969]" /> Available Batches
            </h2>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-2 pr-4">Batch Code</th>
                    <th className="py-2 pr-4">Schedule</th>
                    <th className="py-2 pr-4">Start Date</th>
                    <th className="py-2 pr-4">Seats</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(course.available_batches || []).map((b, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4 font-semibold text-[#0f2942]">{b.batchCode}</td>
                      <td className="py-3 pr-4 text-slate-600">{b.schedule}</td>
                      <td className="py-3 pr-4 text-slate-600">{b.startDate}</td>
                      <td className="py-3 pr-4 text-slate-600">{b.seats}</td>
                      <td className="py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Trainer Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#0f2942]">
              <User className="h-4 w-4 text-[#b97d1d]" /> Lead Trainer Information
            </h2>
            {course.faculty_name ? (
              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={course.faculty_photo_url || '/images/training-lab.jpg'}
                    alt={course.faculty_name}
                    className="h-14 w-14 rounded-full object-cover border border-slate-200"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#0f2942]">{course.faculty_name}</p>
                    <p className="text-xs text-slate-500">{course.faculty_designation}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600">
                  <strong>Qualification:</strong> {course.faculty_qualification}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>Experience:</strong> {course.faculty_experience_years} Years
                </p>
                <p className="text-xs leading-relaxed text-slate-600">{course.faculty_bio}</p>
                <Link to="/faculty" className="inline-block text-xs font-semibold text-[#0f2942] hover:underline">
                  View Faculty Directory →
                </Link>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500">
                Trainer assignment pending verification by administration.
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
