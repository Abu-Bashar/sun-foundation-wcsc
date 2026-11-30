import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, FileText, HelpCircle, Search } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { StatusBadge } from '../components/ui/Badge';

const ADMISSION_STEPS = [
  { step: '01', title: 'Select Programme & Review Eligibility', desc: 'Explore our vocational tracks and check educational prerequisites.' },
  { step: '02', title: 'Submit Online Application', desc: 'Complete the admission form below and save your generated Reference Code.' },
  { step: '03', title: 'Counselling & Document Verification', desc: 'Attend an orientation or document check with our Admissions Desk.' },
  { step: '04', title: 'Batch Allotment & Portal Activation', desc: 'Receive batch schedule and activate your Student Portal account.' },
];

const REQUIRED_DOCS = [
  'Government-issued Photo Identity Proof (e.g., Aadhaar / Passport / Voter ID — verified at campus)',
  'Latest Educational Qualification Marksheet / Certificate',
  'Passport-size Photographs (for institutional ID records)',
  'Proof of Residence / Address',
  'Guardian Contact Details (for applicants under 18 or dependent learners)',
];

const FAQS = [
  {
    q: 'Are all listed courses currently confirmed intakes?',
    a: 'Courses marked "Sample Course" are editable curriculum templates until verified by the institute administrator. Submitting an application registers your interest and connects you with the counselling desk.',
  },
  {
    q: 'How can I track my submitted application?',
    a: 'Use the Application Status Tracker section on this page with your Reference Code (e.g., WCSC-APP-2026-...) and the email address used during submission.',
  },
  {
    q: 'Do I need prior coding or design experience?',
    a: 'Most foundational vocational programs are structured for beginners meeting the basic 10+2 or equivalent eligibility criteria.',
  },
];

export function AdmissionsPage() {
  useDocumentMeta({
    title: 'Admissions',
    description:
      'Apply online to Sun Foundation – World Class Skill Centre (WCSC), review eligibility and required documents, and track application status.',
  });

  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState(null);

  const [form, setForm] = useState({
    fullName: '',
    dateOfBirth: '',
    email: '',
    mobileNumber: '',
    address: '',
    educationalQualification: '',
    courseId: searchParams.get('courseId') || '',
    coursePreference: searchParams.get('course') || '',
    previousExperience: '',
    additionalInfo: '',
  });

  // Tracker state
  const [trackRef, setTrackRef] = useState('');
  const [trackEmail, setTrackEmail] = useState('');
  const [tracking, setTracking] = useState(false);
  const [trackResult, setTrackResult] = useState(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    api
      .get('/courses?limit=50')
      .then((res) => setCourses(res.data.items || []))
      .catch(() => {});
  }, []);

  const handleCourseSelect = (e) => {
    const selectedId = e.target.value;
    const found = courses.find((c) => String(c.id) === selectedId);
    setForm((prev) => ({
      ...prev,
      courseId: selectedId,
      coursePreference: found ? found.title : prev.coursePreference,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/admissions/apply', form);
      setSubmittedRef(res.data);
      toast.success('Admission application submitted!');
      setForm({
        fullName: '',
        dateOfBirth: '',
        email: '',
        mobileNumber: '',
        address: '',
        educationalQualification: '',
        courseId: '',
        coursePreference: '',
        previousExperience: '',
        additionalInfo: '',
      });
    } catch (err) {
      toast.error(err.message || 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e) => {
    e.preventDefault();
    setTracking(true);
    setTrackError('');
    setTrackResult(null);
    try {
      const res = await api.get(
        `/admissions/track?referenceCode=${encodeURIComponent(trackRef)}&email=${encodeURIComponent(trackEmail)}`
      );
      setTrackResult(res.data);
    } catch (err) {
      setTrackError(err.message || 'Application not found.');
    } finally {
      setTracking(false);
    }
  };

  return (
    <div className="bg-slate-50 pb-16">
      <section className="border-b border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
            Admissions Desk
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#0f2942] sm:text-4xl">
            Admissions &amp; Online Application
          </h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
            Follow our transparent four-step admission process, submit your online application, or track an existing submission.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ADMISSION_STEPS.map((s) => (
              <div key={s.step} className="rounded-xl border border-slate-200 bg-slate-50 p-5">
                <span className="text-xs font-bold text-[#b97d1d]">STEP {s.step}</span>
                <h2 className="mt-1 text-base font-bold text-[#0f2942]">{s.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Application Form */}
        <div className="lg:col-span-7">
          <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs">
            <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2942]">
              <ClipboardCheck className="h-5 w-5 text-[#b97d1d]" /> Student Application Form
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              All fields marked with * are required.
            </p>

            {submittedRef && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-900">
                <div className="flex items-center gap-2 font-bold text-emerald-800">
                  <CheckCircle2 className="h-5 w-5" /> Application Recorded Successfully
                </div>
                <p className="mt-2">
                  Your Application Reference Code is:{' '}
                  <strong className="font-mono text-base select-all">{submittedRef.reference_code}</strong>
                </p>
                <p className="mt-1 text-xs text-emerald-800">
                  Keep this reference code safe to track your admission status below.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="Applicant full name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Date of Birth *
                  </label>
                  <input
                    type="date"
                    required
                    value={form.dateOfBirth}
                    onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="applicant@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.mobileNumber}
                    onChange={(e) => setForm({ ...form, mobileNumber: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="+91 XXXXX XXXXX"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Residential Address *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  placeholder="House/Street, Locality, City, State, PIN"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Educational Qualification *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.educationalQualification}
                    onChange={(e) =>
                      setForm({ ...form, educationalQualification: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                    placeholder="e.g., 10+2 / Diploma / B.Sc."
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Preference *
                  </label>
                  <select
                    required
                    value={form.courseId}
                    onChange={handleCourseSelect}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  >
                    <option value="">Select a program...</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Previous Experience (Optional)
                </label>
                <input
                  type="text"
                  value={form.previousExperience}
                  onChange={(e) => setForm({ ...form, previousExperience: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  placeholder="Prior courses, internships, or computer familiarity"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Additional Information (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.additionalInfo}
                  onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
                  placeholder="Preferred batch timing or specific questions"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-[#0f2942] py-3 text-sm font-semibold text-white hover:bg-[#163b5f] disabled:opacity-60 transition-colors"
              >
                {submitting ? 'Submitting Application...' : 'Submit Admission Application'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Sidebar: Tracker, Documents & FAQs */}
        <div className="lg:col-span-5 space-y-6">
          {/* Status Tracker */}
          <div id="track" className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
              <Search className="h-5 w-5 text-[#175969]" /> Track Application Status
            </h2>
            <p className="mt-1 text-xs text-slate-600">
              Enter your Reference Code (sample: <code className="font-mono">WCSC-APP-2026-0001</code> with <code className="font-mono">rohan.sample@example.com</code>).
            </p>
            <form onSubmit={handleTrack} className="mt-4 space-y-3">
              <input
                type="text"
                required
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                placeholder="Reference Code (e.g., WCSC-APP-2026-0001)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
              />
              <input
                type="email"
                required
                value={trackEmail}
                onChange={(e) => setTrackEmail(e.target.value)}
                placeholder="Applicant Email Address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0f2942] focus:outline-none"
              />
              <button
                type="submit"
                disabled={tracking}
                className="w-full rounded-lg border border-[#0f2942] bg-slate-50 py-2 text-sm font-semibold text-[#0f2942] hover:bg-slate-100"
              >
                {tracking ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {trackError && <p className="mt-3 text-xs text-rose-600 font-medium">{trackError}</p>}
            {trackResult && (
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-slate-600">
                    {trackResult.reference_code}
                  </span>
                  <StatusBadge status={trackResult.status} />
                </div>
                <p className="font-bold text-[#0f2942]">{trackResult.full_name}</p>
                <p className="text-xs text-slate-600">Program: {trackResult.course_preference}</p>
                {trackResult.admin_remarks && (
                  <p className="text-xs text-slate-700 pt-1 border-t border-slate-200">
                    <strong>Remarks:</strong> {trackResult.admin_remarks}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Required Documents & Eligibility */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
              <FileText className="h-5 w-5 text-[#b97d1d]" /> Required Documents &amp; Eligibility
            </h2>
            <p className="mt-2 text-xs text-slate-600">
              General eligibility requires 10th / 10+2 pass or equivalent depending on the chosen course track. Keep the following ready for verification:
            </p>
            <ul className="mt-3 space-y-2 text-xs text-slate-700">
              {REQUIRED_DOCS.map((doc) => (
                <li key={doc} className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* FAQs */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[#0f2942]">
              <HelpCircle className="h-5 w-5 text-[#175969]" /> Frequently Asked Questions
            </h2>
            <div className="mt-4 space-y-4">
              {FAQS.map((item) => (
                <div key={item.q} className="border-b border-slate-100 pb-3 last:border-none last:pb-0">
                  <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
