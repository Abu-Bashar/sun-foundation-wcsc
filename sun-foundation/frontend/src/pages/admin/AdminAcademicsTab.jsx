import { useEffect, useState } from 'react';
import { Calendar, CheckSquare, ClipboardList, FileText, Trash2, Upload } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/Badge';

export function AdminAcademicsTab() {
  const toast = useToast();
  const [subTab, setSubTab] = useState('attendance');
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [attendanceLogs, setAttendanceLogs] = useState([]);
  const [assignmentsData, setAssignmentsData] = useState({ assignments: [], submissions: [] });
  const [resources, setResources] = useState([]);

  // Attendance form
  const [attCourseId, setAttCourseId] = useState('');
  const [attDate, setAttDate] = useState(new Date().toISOString().slice(0, 10));
  const [attStatuses, setAttStatuses] = useState({});

  // Assignment create
  const [asgForm, setAsgForm] = useState({
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    maxScore: 100,
  });

  // Resource create
  const [resForm, setResForm] = useState({
    courseId: '',
    title: '',
    description: '',
    resourceType: 'document',
    externalUrl: '',
  });
  const [resFile, setResFile] = useState(null);

  const loadAll = async () => {
    try {
      const [cRes, sRes, attRes, asgRes, rRes] = await Promise.all([
        api.get('/courses?limit=50'),
        api.get('/admin/students?limit=100'),
        api.get('/admin/attendance'),
        api.get('/admin/assignments'),
        api.get('/admin/resources'),
      ]);
      const courseItems = cRes.data.items || [];
      setCourses(courseItems);
      setStudents(sRes.data.items || []);
      setAttendanceLogs(attRes.data || []);
      setAssignmentsData(asgRes.data || { assignments: [], submissions: [] });
      setResources(rRes.data || []);

      if (courseItems.length && !attCourseId) {
        setAttCourseId(String(courseItems[0].id));
        setAsgForm((p) => ({ ...p, courseId: String(courseItems[0].id) }));
        setResForm((p) => ({ ...p, courseId: String(courseItems[0].id) }));
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const enrolledForCourse = students.filter((s) =>
    (s.enrollments || []).some((e) => String(e.course_id) === String(attCourseId))
  );

  const handleMarkAttendance = async (e) => {
    e.preventDefault();
    if (!enrolledForCourse.length) {
      toast.error('No students enrolled in this course yet.');
      return;
    }
    const records = enrolledForCourse.map((s) => ({
      studentId: s.id,
      status: attStatuses[s.id] || 'present',
    }));
    try {
      await api.post('/admin/attendance', {
        courseId: Number(attCourseId),
        attendanceDate: attDate,
        records,
      });
      toast.success('Attendance saved.');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/assignments', asgForm);
      toast.success('Assignment published.');
      setAsgForm({ courseId: courses[0]?.id ? String(courses[0].id) : '', title: '', description: '', dueDate: '', maxScore: 100 });
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleGrade = async (subId, score, feedback) => {
    try {
      await api.patch(`/admin/submissions/${subId}/grade`, { score, feedback, status: 'graded' });
      toast.success('Submission graded.');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(resForm).forEach(([k, v]) => fd.append(k, v));
      if (resFile) fd.append('file', resFile);
      await api.post('/admin/resources', fd);
      toast.success('Resource uploaded.');
      setResForm({ courseId: courses[0]?.id ? String(courses[0].id) : '', title: '', description: '', resourceType: 'document', externalUrl: '' });
      setResFile(null);
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDeleteResource = async (id) => {
    try {
      await api.delete(`/admin/resources/${id}`);
      toast.success('Resource deleted.');
      loadAll();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'attendance', label: 'Attendance Register', icon: Calendar },
          { id: 'assignments', label: 'Assignments & Grading', icon: ClipboardList },
          { id: 'resources', label: 'Learning Resources', icon: FileText },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold border ${
                subTab === t.id
                  ? 'border-[#0f2942] bg-[#0f2942] text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-4 w-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* ATTENDANCE */}
      {subTab === 'attendance' && (
        <div className="space-y-6">
          <form onSubmit={handleMarkAttendance} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0f2942]">Mark Daily Course Attendance</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <select
                value={attCourseId}
                onChange={(e) => setAttCourseId(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="date"
                required
                value={attDate}
                onChange={(e) => setAttDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            {enrolledForCourse.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">No students enrolled in this course yet.</p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {enrolledForCourse.map((s) => (
                  <div key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                    <div>
                      <span className="font-semibold text-slate-900">{s.full_name}</span>{' '}
                      <span className="font-mono text-xs text-slate-500">({s.enrollment_no})</span>
                    </div>
                    <select
                      value={attStatuses[s.id] || 'present'}
                      onChange={(e) => setAttStatuses({ ...attStatuses, [s.id]: e.target.value })}
                      className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium"
                    >
                      <option value="present">Present</option>
                      <option value="late">Late</option>
                      <option value="absent">Absent</option>
                      <option value="excused">Excused</option>
                    </select>
                  </div>
                ))}
              </div>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
            >
              <CheckSquare className="h-4 w-4" /> Save Attendance
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {attendanceLogs.slice(0, 20).map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-2.5 text-xs">{new Date(a.attendance_date).toLocaleDateString('en-IN')}</td>
                    <td className="px-4 py-2.5 text-xs font-semibold">{a.student_name}</td>
                    <td className="px-4 py-2.5 text-xs text-slate-600">{a.course_title}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={a.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ASSIGNMENTS & GRADING */}
      {subTab === 'assignments' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateAssignment} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0f2942]">Create New Assignment</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <select
                required
                value={asgForm.courseId}
                onChange={(e) => setAsgForm({ ...asgForm, courseId: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="date"
                required
                value={asgForm.dueDate}
                onChange={(e) => setAsgForm({ ...asgForm, dueDate: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min="1"
                value={asgForm.maxScore}
                onChange={(e) => setAsgForm({ ...asgForm, maxScore: e.target.value })}
                placeholder="Max Score"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Assignment Title *"
              value={asgForm.title}
              onChange={(e) => setAsgForm({ ...asgForm, title: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              required
              placeholder="Instructions & Deliverables *"
              value={asgForm.description}
              onChange={(e) => setAsgForm({ ...asgForm, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">
              Publish Assignment
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0f2942]">Student Submissions</h3>
            {assignmentsData.submissions.length === 0 ? (
              <p className="text-xs text-slate-500">No student submissions received yet.</p>
            ) : (
              <div className="space-y-3">
                {assignmentsData.submissions.map((sub) => (
                  <SubmissionRow key={sub.id} sub={sub} onGrade={handleGrade} />
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* RESOURCES */}
      {subTab === 'resources' && (
        <div className="space-y-6">
          <form onSubmit={handleCreateResource} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
            <h3 className="text-base font-bold text-[#0f2942]">Upload Learning Resource</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <select
                required
                value={resForm.courseId}
                onChange={(e) => setResForm({ ...resForm, courseId: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Resource Title *"
                value={resForm.title}
                onChange={(e) => setResForm({ ...resForm, title: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={resForm.resourceType}
                onChange={(e) => setResForm({ ...resForm, resourceType: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="document">Document</option>
                <option value="pdf">PDF</option>
                <option value="slides">Slides</option>
                <option value="video_link">Video Link</option>
                <option value="dataset">Dataset</option>
              </select>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <input
                type="url"
                placeholder="External URL (optional if uploading file)"
                value={resForm.externalUrl}
                onChange={(e) => setResForm({ ...resForm, externalUrl: e.target.value })}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="file"
                onChange={(e) => setResFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
            >
              <Upload className="h-4 w-4" /> Upload Resource
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
            {resources.map((r) => (
              <div key={r.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div>
                  <p className="font-semibold text-[#0f2942]">{r.title}</p>
                  <p className="text-xs text-slate-500">{r.course_title} • {r.resource_type}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteResource(r.id)}
                  className="text-rose-600 hover:text-rose-800 p-1"
                  aria-label="Delete resource"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SubmissionRow({ sub, onGrade }) {
  const [score, setScore] = useState(sub.score ?? '');
  const [feedback, setFeedback] = useState(sub.feedback || '');

  return (
    <div className="rounded-lg border border-slate-200 p-4 space-y-2 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold text-[#0f2942]">
          {sub.student_name} ({sub.enrollment_no}) — {sub.assignment_title}
        </p>
        <StatusBadge status={sub.status} />
      </div>
      {sub.submission_text && <p className="text-slate-700">{sub.submission_text}</p>}
      {sub.file_url && (
        <a href={sub.file_url} target="_blank" rel="noreferrer" className="text-[#0f2942] underline font-semibold">
          Download Submitted File
        </a>
      )}
      <div className="flex flex-wrap gap-2 pt-2">
        <input
          type="number"
          placeholder={`Score / ${sub.max_score}`}
          value={score}
          onChange={(e) => setScore(e.target.value)}
          className="w-28 rounded border border-slate-300 px-2 py-1"
        />
        <input
          type="text"
          placeholder="Feedback"
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          className="flex-1 min-w-[180px] rounded border border-slate-300 px-2 py-1"
        />
        <button
          type="button"
          onClick={() => onGrade(sub.id, score, feedback)}
          className="rounded bg-[#0f2942] px-3 py-1 font-semibold text-white"
        >
          Save Grade
        </button>
      </div>
    </div>
  );
}
