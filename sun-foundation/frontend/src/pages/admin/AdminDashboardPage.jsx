import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FileSpreadsheet,
  Globe,
  GraduationCap,
  Layers,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { LoadingSpinner } from '../../components/ui/LoadingSpinner';
import { StatusBadge } from '../../components/ui/Badge';
import { AdminCoursesTab } from './AdminCoursesTab';
import { AdminAdmissionsTab } from './AdminAdmissionsTab';
import { AdminStudentsTab } from './AdminStudentsTab';
import { AdminAcademicsTab } from './AdminAcademicsTab';
import { AdminCommunityTab } from './AdminCommunityTab';
import { AdminCmsTab, AdminUsersTab } from './AdminCmsAndUsersTab';

const ADMIN_TABS = [
  { id: 'analytics', label: 'Analytics Overview', icon: BarChart3, roles: ['super_admin', 'admin', 'trainer'] },
  { id: 'admissions', label: 'Applications', icon: FileSpreadsheet, roles: ['super_admin', 'admin'] },
  { id: 'students', label: 'Students & Certificates', icon: Users, roles: ['super_admin', 'admin'] },
  { id: 'courses', label: 'Courses & Programs', icon: BookOpen, roles: ['super_admin', 'admin'] },
  { id: 'academics', label: 'Attendance & Assignments', icon: ClipboardCheck, roles: ['super_admin', 'admin', 'trainer'] },
  { id: 'community', label: 'News, Gallery & Placements', icon: Layers, roles: ['super_admin', 'admin'] },
  { id: 'cms', label: 'Website Content (CMS)', icon: Globe, roles: ['super_admin', 'admin'] },
  { id: 'users', label: 'Users & RBAC Roles', icon: Shield, roles: ['super_admin'] },
];

export function AdminDashboardPage() {
  useDocumentMeta({ title: 'Admin & Trainer Console' });

  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('analytics');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const visibleTabs = ADMIN_TABS.filter((t) => t.roles.includes(user?.role));

  useEffect(() => {
    if (activeTab === 'analytics') {
      setLoading(true);
      api
        .get('/admin/analytics')
        .then((res) => setAnalytics(res.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [activeTab]);

  const summary = analytics?.summary || {};
  const maxEnrolled = Math.max(
    1,
    ...(analytics?.enrollmentsByCourse || []).map((c) => c.enrolled_count || 0)
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <div className="lg:hidden flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex items-center gap-2">
          <GraduationCap className="h-6 w-6 text-[#0f2942]" />
          <span className="font-bold text-sm text-[#0f2942]">WCSC Admin Console</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="rounded-lg border border-slate-200 p-2 text-slate-700"
          aria-label="Toggle admin sidebar"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'block' : 'hidden'
        } lg:block w-full lg:w-64 shrink-0 bg-[#09192b] text-slate-200 flex flex-col justify-between`}
      >
        <div>
          <div className="p-5 border-b border-slate-800">
            <Link to="/" className="flex items-center gap-2.5 text-white">
              <GraduationCap className="h-6 w-6 text-amber-400" />
              <div>
                <p className="text-sm font-bold leading-tight">Sun Foundation</p>
                <p className="text-[11px] text-slate-400">Admin &amp; Faculty Console</p>
              </div>
            </Link>
            <div className="mt-4 rounded-lg bg-white/5 p-3">
              <p className="text-xs font-semibold text-white truncate">{user?.full_name}</p>
              <span className="inline-block mt-1 rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                {String(user?.role || '').replace('_', ' ')}
              </span>
            </div>
          </div>

          <nav className="p-3 space-y-1">
            {visibleTabs.map((tab) => {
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
                  <span className="truncate">{tab.label}</span>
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
            ← View Public Site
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
      <main className="flex-1 p-4 sm:p-8 max-w-7xl overflow-x-hidden">
        {activeTab === 'analytics' && (
          loading ? (
            <LoadingSpinner label="Loading institutional analytics..." />
          ) : (
            <div className="space-y-8">
              <div>
                <h1 className="text-2xl font-bold text-[#0f2942]">Institutional Analytics Overview</h1>
                <p className="text-sm text-slate-600">
                  Live database metrics across students, courses, applications, placements, and content verification.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <MetricCard label="Registered Students" value={summary.total_students ?? 0} />
                <MetricCard label="Pending Applications" value={summary.pending_applications ?? 0} sub={`${summary.total_applications ?? 0} total`} />
                <MetricCard label="Active Courses" value={summary.active_courses ?? 0} sub={`${summary.verified_courses ?? 0} verified`} />
                <MetricCard label="New Contact Enquiries" value={summary.new_messages ?? 0} sub={`${summary.open_placements ?? 0} open placements`} />
              </div>

              {(analytics?.verificationChecklist?.unverified_content_sections > 0 ||
                analytics?.verificationChecklist?.unverified_courses > 0) && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="font-bold">Institutional Verification Checklist</p>
                    <p className="text-xs mt-1">
                      You currently have{' '}
                      <strong>{analytics.verificationChecklist.unverified_content_sections}</strong> unverified CMS section(s) and{' '}
                      <strong>{analytics.verificationChecklist.unverified_courses}</strong> sample course(s) awaiting official verification.
                    </p>
                  </div>
                  {['super_admin', 'admin'].includes(user?.role) && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('cms')}
                      className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Review CMS Content
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Course Enrollments Chart */}
                <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-bold text-[#0f2942] mb-4">
                    Enrollments by Course
                  </h2>
                  <div className="space-y-3">
                    {(analytics?.enrollmentsByCourse || []).map((c) => {
                      const pct = Math.round(((c.enrolled_count || 0) / maxEnrolled) * 100);
                      return (
                        <div key={c.id} className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium text-slate-800 truncate pr-4">{c.title}</span>
                            <span className="font-bold text-[#0f2942] shrink-0">{c.enrolled_count} student(s)</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#0f2942]"
                              style={{ width: `${Math.max(4, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Applications */}
                <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-6">
                  <h2 className="text-base font-bold text-[#0f2942] mb-4">
                    Recent Admission Applications
                  </h2>
                  <div className="divide-y divide-slate-100">
                    {(analytics?.recentApplications || []).map((a) => (
                      <div key={a.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900 truncate">{a.full_name}</p>
                          <p className="text-slate-500 truncate">{a.course_preference}</p>
                        </div>
                        <StatusBadge status={a.status} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )
        )}

        {activeTab === 'admissions' && <AdminAdmissionsTab />}
        {activeTab === 'students' && <AdminStudentsTab />}
        {activeTab === 'courses' && <AdminCoursesTab />}
        {activeTab === 'academics' && <AdminAcademicsTab />}
        {activeTab === 'community' && <AdminCommunityTab />}
        {activeTab === 'cms' && <AdminCmsTab />}
        {activeTab === 'users' && <AdminUsersTab />}
      </main>
    </div>
  );
}

function MetricCard({ label, value, sub }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-[#0f2942]">{value}</p>
      {sub && <p className="mt-1 text-[11px] text-slate-400">{sub}</p>}
    </div>
  );
}
