import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Download,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  Printer,
  Upload,
  User,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';
import { StatusBadge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';

const TABS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'courses', label: 'Courses & Timetable', icon: BookOpen },
  { id: 'attendance', label: 'Attendance', icon: Calendar },
  { id: 'assignments', label: 'Assignments & Results', icon: ClipboardList },
  { id: 'resources', label: 'Learning Resources', icon: FileText },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'placements', label: 'Placements', icon: Briefcase },
  { id: 'profile', label: 'My Profile', icon: User },
];

export function StudentDashboardPage() {
  useDocumentMeta({ title: 'Student Portal' });

  const { user, logout, refreshMe } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  // Assignment submission modal
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const [savingSubmission, setSavingSubmission] = useState(false);

  // Certificate preview modal
  const [previewCert, setPreviewCert] = useState(null);

  // Profile form
  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    guardianName: '',
    guardianPhone: '',
    educationalQualification: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/student/dashboard');
      setDashboard(res.data);
      const u = res.data.user || {};
      const s = res.data.student || {};
      setProfileForm({
        fullName: u.full_name || '',
        phone: u.phone || '',
        address: s.address || '',
        city: s.city || '',
        state: s.state || '',
        guardianName: s.guardian_name || '',
        guardianPhone: s.guardian_phone || '',
        educationalQualification: s.educational_qualification || '',
        bio: s.bio || '',
      });
    } catch (err) {
      toast.error(err.message || 'Unable to load student portal.');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!submittingAssignment) return;
    setSavingSubmission(true);
    try {
      const fd = new FormData();
      if (submissionText.trim()) fd.append('submissionText', submissionText.trim());
      if (submissionFile) fd.append('file', submissionFile);
      await api.post(`/student/assignments/${submittingAssignment.id}/submit`, fd);
      toast.success('Assignment submitted successfully.');
      setSubmittingAssignment(null);
      setSubmissionText('');
      setSubmissionFile(null);
      loadDashboard();
    } catch (err) {
      toast.error(err.message || 'Submission failed.');
    } finally {
      setSavingSubmission(false);
    }
  };

  const handlePlacementApply = async (placementId) => {
    try {
      await api.post(`/student/placements/${placementId}/apply`, {
        coverNote: 'Applied through WCSC Student Portal.',
      });
      toast.success('Application submitted!');
      loadDashboard();
    } catch (err) {
      toast.error(err.message || 'Unable to apply.');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/auth/profile', profileForm);
      toast.success('Profile updated successfully.');
      await refreshMe();
      loadDashboard();
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingSpinner label="Loading Student Portal..." />
      </div>
    );
  }

  const enrollments = dashboard?.enrollments || [];
  const attendance = dashboard?.attendance || { logs: [], totalSessions: 0, presentSessions: 0, percentage: 0 };
  const assignments = dashboard?.assignments || [];
  const resources = dashboard?.resources || [];
  const announcements = dashboard?.announcements || [];
  const certificates = dashboard?.certificates || [];
  const placements = dashboard?.placements || [];
  const placementApps = dashboard?.placementApplications || [];
  const appliedIds = new Set(placementApps.map((pa) => pa.placement_id));

  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((acc, e) => acc + (e.progress_percent || 0), 0) / enrollments.length)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 no-print">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-[#0f2942]" />
          <span className="font-bold text-sm text-[#0f2942]">WCSC Student Portal</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg border border-slate-200 p-2 text-slate-700"
          aria-label="Toggle menu"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 border-r border-slate-200 bg-[#09192b] text-slate-200 flex flex-col justify-between no-print`}
      >
        <div>
          <div className="p-5 border-b border-slate-800">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <GraduationCap className="h-6 w-6 text-amber-400" />
              <div>
                <p className="text-sm font-bold leading-tight">Sun Foundation</p>
                <p className="text-[11px] text-slate-400">Student Portal</p>
              </div>
            </Link>
            <div className="mt-4 rounded-lg bg-white/5 p-3">
              <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
              <p className="text-[11px] font-mono text-amber-300 mt-0.5">
                {dashboard?.student?.enrollment_no}
              </p>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#0f2942] font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            className="block rounded-lg border border-slate-700 px-3 py-2 text-center text-xs font-medium text-slate-300 hover:bg-white/5"
          >
            ← Back to Public Website
          </Link>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-rose-600/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-600/30"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-8 max-w-6xl">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-[#0f2942]">
                Welcome, {user?.full_name}
              </h1>
              <p className="text-sm text-slate-600">
                Enrollment ID: <span className="font-mono font-semibold">{dashboard?.student?.enrollment_no}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">Enrolled Courses</p>
                <p className="mt-2 text-2xl font-bold text-[#0f2942]">{enrollments.length}</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">Average Progress</p>
                <p className="mt-2 text-2xl font-bold text-[#0f2942]">{avgProgress}%</p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">Attendance Rate</p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">{attendance.percentage}%</p>
                <p className="text-[11px] text-slate-400">
                  {attendance.presentSessions} of {attendance.totalSessions} sessions
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-xs font-medium text-slate-500">Issued Certificates</p>
                <p className="mt-2 text-2xl font-bold text-[#b97d1d]">{certificates.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#0f2942] mb-4">Active Course Progress</h2>
                {enrollments.length === 0 ? (
                  <EmptyState
                    title="No active course enrollments yet"
                    description="Contact admissions or browse courses to enroll in an upcoming batch."
                  />
                ) : (
                  <div className="space-y-4">
                    {enrollments.map((e) => (
                      <div key={e.id} className="rounded-lg border border-slate-200 p-4">
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-bold text-sm text-[#0f2942]">{e.course_title}</p>
                          <StatusBadge status={e.status} />
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Batch: {e.batch_code} • Trainer: {e.trainer_name || 'Assigned Mentor'}
                        </p>
                        <div className="mt-3">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-slate-600">Curriculum Progress</span>
                            <span className="font-semibold text-[#0f2942]">{e.progress_percent}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full bg-[#0f2942] rounded-full"
                              style={{ width: `${e.progress_percent}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="flex items-center gap-2 text-base font-bold text-[#0f2942] mb-4">
                  <Megaphone className="h-4 w-4 text-[#b97d1d]" /> Recent Announcements
                </h2>
                <div className="space-y-3">
                  {announcements.slice(0, 4).map((a) => (
                    <div key={a.id} className="border-b border-slate-100 pb-3 last:border-none">
                      <span className="text-[11px] font-semibold text-[#175969]">{a.category}</span>
                      <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{a.summary}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* COURSES & TIMETABLE */}
        {activeTab === 'courses' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#0f2942]">Enrolled Courses, Batches &amp; Timetable</h1>
            {enrollments.length === 0 ? (
              <EmptyState title="Not enrolled in any batch yet" />
            ) : (
              enrollments.map((e) => (
                <div key={e.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-bold text-[#0f2942]">{e.course_title}</h2>
                      <p className="text-xs text-slate-500">
                        Batch: <strong>{e.batch_code}</strong> • Mode: {e.mode} • Duration: {e.duration} • Trainer: {e.trainer_name || 'TBD'}
                      </p>
                    </div>
                    <StatusBadge status={e.status} />
                  </div>

                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                      Weekly Batch Timetable
                    </h3>
                    {(e.timetable || []).length === 0 ? (
                      <p className="text-xs text-slate-500">Timetable will be published by your trainer.</p>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {e.timetable.map((slot, idx) => (
                          <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                            <p className="font-bold text-[#0f2942]">{slot.day}</p>
                            <p className="text-slate-600 mt-0.5">{slot.time}</p>
                            <p className="font-medium text-slate-800 mt-1">{slot.topic}</p>
                            <p className="text-slate-500 mt-0.5">{slot.room}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ATTENDANCE */}
        {activeTab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">Attendance Record</h1>
                <p className="text-sm text-slate-600">
                  Overall Attendance: <strong>{attendance.percentage}%</strong> ({attendance.presentSessions}/{attendance.totalSessions} sessions)
                </p>
              </div>
            </div>

            {attendance.logs.length === 0 ? (
              <EmptyState title="No attendance records marked yet" />
            ) : (
              <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Date</th>
                      <th className="px-4 py-3">Course</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendance.logs.map((row) => (
                      <tr key={row.id}>
                        <td className="px-4 py-3 font-medium">
                          {new Date(row.attendance_date).toLocaleDateString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-slate-700">{row.course_title}</td>
                        <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                        <td className="px-4 py-3 text-xs text-slate-500">{row.remarks || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ASSIGNMENTS & ASSESSMENT RESULTS */}
        {activeTab === 'assignments' && (
          <div className="space-y-8">
            <div>
              <h1 className="text-2xl font-bold text-[#0f2942]">Assignments &amp; Assessment Results</h1>
              <p className="text-sm text-slate-600">Submit coursework online and review graded feedback.</p>
            </div>

            {/* Course Assessment Summary */}
            <div className="rounded-xl border border-slate-200 bg-white p-6">
              <h2 className="text-base font-bold text-[#0f2942] mb-3">Overall Course Assessment Results</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="py-2 pr-4">Course</th>
                      <th className="py-2 pr-4">Batch</th>
                      <th className="py-2 pr-4">Score</th>
                      <th className="py-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {enrollments.map((e) => (
                      <tr key={e.id}>
                        <td className="py-3 pr-4 font-semibold text-[#0f2942]">{e.course_title}</td>
                        <td className="py-3 pr-4 text-slate-600">{e.batch_code}</td>
                        <td className="py-3 pr-4 font-medium">
                          {e.assessment_score !== null ? `${e.assessment_score}%` : 'Pending Evaluation'}
                        </td>
                        <td className="py-3 font-bold text-[#175969]">
                          {e.assessment_grade || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Assignments List */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#0f2942]">Coursework Assignments</h2>
              {assignments.length === 0 ? (
                <EmptyState title="No assignments posted yet" />
              ) : (
                assignments.map((a) => (
                  <div key={a.id} className="rounded-xl border border-slate-200 bg-white p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-semibold text-[#175969]">{a.course_title}</span>
                        <h3 className="text-base font-bold text-[#0f2942] mt-0.5">{a.title}</h3>
                        <p className="text-sm text-slate-600 mt-1.5">{a.description}</p>
                        <p className="text-xs text-slate-500 mt-2">
                          Due: <strong>{new Date(a.due_date).toLocaleDateString('en-IN')}</strong> • Max Score: {a.max_score}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-2">
                        {a.submission_status ? (
                          <StatusBadge status={a.submission_status} />
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                            Not Submitted
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setSubmittingAssignment(a);
                            setSubmissionText(a.submission_text || '');
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163b5f]"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          {a.submission_id ? 'Update Submission' : 'Submit Work'}
                        </button>
                      </div>
                    </div>

                    {a.submission_id && (
                      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                        <p>
                          <strong>Submitted:</strong> {new Date(a.submitted_at).toLocaleString('en-IN')}
                        </p>
                        {a.score !== null && (
                          <p className="text-emerald-700 font-semibold">
                            Score: {a.score} / {a.max_score}
                          </p>
                        )}
                        {a.feedback && (
                          <p className="text-slate-700">
                            <strong>Trainer Feedback:</strong> {a.feedback}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* LEARNING RESOURCES */}
        {activeTab === 'resources' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#0f2942]">Learning Resources &amp; Study Materials</h1>
            {resources.length === 0 ? (
              <EmptyState title="No study resources uploaded yet" />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {resources.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold uppercase text-[#175969]">
                        {r.course_title} • {r.resource_type}
                      </span>
                      <h2 className="mt-1 text-base font-bold text-[#0f2942]">{r.title}</h2>
                      {r.description && <p className="mt-1.5 text-sm text-slate-600">{r.description}</p>}
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <a
                        href={r.file_url || r.external_url || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0f2942] hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" /> Open / Download Material
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* CERTIFICATES */}
        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#0f2942]">Issued Certificates</h1>
            {certificates.length === 0 ? (
              <EmptyState
                title="No certificates issued yet"
                description="Certificates appear here once you complete course assessments and administration issues your credential."
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {certificates.map((cert) => (
                  <div key={cert.id} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-[#b97d1d]">
                        {cert.certificate_code}
                      </span>
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    </div>
                    <h2 className="text-lg font-bold text-[#0f2942]">{cert.course_title}</h2>
                    <p className="text-xs text-slate-600">
                      Issued: {new Date(cert.issue_date).toLocaleDateString('en-IN')} • Grade: <strong>{cert.grade}</strong>
                    </p>
                    {cert.remarks && <p className="text-xs text-slate-500">{cert.remarks}</p>}
                    <button
                      type="button"
                      onClick={() => setPreviewCert(cert)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163b5f]"
                    >
                      <Printer className="h-3.5 w-3.5" /> View / Print Certificate
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PLACEMENTS */}
        {activeTab === 'placements' && (
          <div className="space-y-6">
            <h1 className="text-2xl font-bold text-[#0f2942]">Placement &amp; Internship Opportunities</h1>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {placements.map((p) => {
                const alreadyApplied = appliedIds.has(p.id);
                return (
                  <div key={p.id} className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-[#175969]">{p.opportunity_type}</span>
                      <h2 className="mt-1 text-base font-bold text-[#0f2942]">{p.title}</h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {p.company_name} • {p.location}
                      </p>
                      <p className="mt-2.5 text-sm text-slate-600">{p.description}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-xs text-slate-500">{p.package_or_stipend || 'Editable Compensation'}</span>
                      {alreadyApplied ? (
                        <span className="text-xs font-semibold text-emerald-700">✓ Applied</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handlePlacementApply(p.id)}
                          className="rounded-lg bg-[#0f2942] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#163b5f]"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PROFILE */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl space-y-6">
            <h1 className="text-2xl font-bold text-[#0f2942]">Student Profile Settings</h1>
            <form onSubmit={handleProfileSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.fullName}
                    onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Educational Qualification</label>
                  <input
                    type="text"
                    value={profileForm.educationalQualification}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, educationalQualification: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Name</label>
                  <input
                    type="text"
                    value={profileForm.guardianName}
                    onChange={(e) => setProfileForm({ ...profileForm, guardianName: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Guardian Phone</label>
                  <input
                    type="tel"
                    value={profileForm.guardianPhone}
                    onChange={(e) => setProfileForm({ ...profileForm, guardianPhone: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Bio / Career Goal</label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="rounded-lg bg-[#0f2942] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#163b5f] disabled:opacity-60"
              >
                {savingProfile ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Assignment Submission Modal */}
      {submittingAssignment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSubmittingAssignment(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold text-[#0f2942]">Submit Assignment</h2>
            <p className="text-xs text-slate-600 mt-1">{submittingAssignment.title}</p>

            <form onSubmit={handleAssignmentSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Submission Notes / Repository or Solution Link
                </label>
                <textarea
                  rows={4}
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  placeholder="Describe your work or paste your project URL..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Attach File (PDF, DOCX, ZIP, Image — max 5 MB)
                </label>
                <input
                  type="file"
                  onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:font-semibold file:text-[#0f2942]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmittingAssignment(null)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingSubmission}
                  className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
                >
                  {savingSubmission ? 'Uploading...' : 'Submit Assignment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Certificate Print Modal */}
      {previewCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setPreviewCert(null)}
        >
          <div
            className="w-full max-w-2xl rounded-xl bg-white p-8 border-4 border-[#0f2942] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border border-[#b97d1d] p-6 text-center space-y-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#b97d1d]">
                Sun Foundation – World Class Skill Centre (WCSC)
              </p>
              <h2 className="font-editorial text-3xl font-bold text-[#0f2942]">
                Certificate of Competency
              </h2>
              <p className="text-sm text-slate-600">This certifies that</p>
              <p className="text-2xl font-bold text-[#0f2942]">{user?.full_name}</p>
              <p className="text-sm text-slate-600">
                Enrollment No: <span className="font-mono">{dashboard?.student?.enrollment_no}</span>
              </p>
              <p className="text-sm text-slate-600">
                has completed the skill training program in
              </p>
              <p className="text-lg font-bold text-[#175969]">{previewCert.course_title}</p>
              <p className="text-sm text-slate-700">
                Performance Grade: <strong>{previewCert.grade}</strong> • Issue Date:{' '}
                {new Date(previewCert.issue_date).toLocaleDateString('en-IN')}
              </p>
              <p className="text-[11px] font-mono text-slate-500 pt-2">
                Verification Code: {previewCert.certificate_code}
              </p>
              {previewCert.remarks && (
                <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded">
                  {previewCert.remarks}
                </p>
              )}
            </div>
            <div className="mt-5 flex justify-end gap-3 no-print">
              <button
                type="button"
                onClick={() => setPreviewCert(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-4 w-4" /> Print / Save PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
