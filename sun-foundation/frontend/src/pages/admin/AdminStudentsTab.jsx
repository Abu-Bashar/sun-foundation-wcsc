import { useEffect, useState } from 'react';
import { Award, Download, Plus, Search, UserCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/Badge';

export function AdminStudentsTab() {
  const toast = useToast();
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [search, setSearch] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [newStudent, setNewStudent] = useState({
    fullName: '',
    email: '',
    phone: '',
    educationalQualification: '',
    city: '',
    courseId: '',
    batchCode: 'BATCH-01',
  });

  const [enrollModal, setEnrollModal] = useState(null);
  const [enrollForm, setEnrollForm] = useState({
    courseId: '',
    batchCode: 'BATCH-01',
    progressPercent: 0,
    assessmentScore: '',
    assessmentGrade: '',
    status: 'enrolled',
  });

  const [certForm, setCertForm] = useState({
    studentId: '',
    courseId: '',
    grade: 'A',
    remarks: '',
  });

  const load = async () => {
    try {
      const [sRes, cRes, certRes] = await Promise.all([
        api.get(`/admin/students?search=${encodeURIComponent(search)}`),
        api.get('/courses?limit=50'),
        api.get('/admin/certificates'),
      ]);
      setStudents(sRes.data.items || []);
      setCourses(cRes.data.items || []);
      setCertificates(certRes.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [search]);

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/students', newStudent);
      toast.success('Student account created (default password: Student@1234 if omitted).');
      setShowCreate(false);
      setNewStudent({ fullName: '', email: '', phone: '', educationalQualification: '', city: '', courseId: '', batchCode: 'BATCH-01' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEnrollSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/enrollments', {
        studentId: enrollModal.id,
        ...enrollForm,
      });
      toast.success('Enrollment and assessment record saved.');
      setEnrollModal(null);
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleIssueCert = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/certificates', certForm);
      toast.success('Certificate issued successfully.');
      setCertForm({ studentId: '', courseId: '', grade: 'A', remarks: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0f2942]">Students, Enrollments &amp; Certificates</h2>
          <p className="text-xs text-slate-500">Manage student records, batch enrollments, assessment grades, and certificates.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => api.download('/admin/students/export', 'wcsc-students.csv')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f2942]"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setShowCreate(!showCreate)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      </div>

      {showCreate && (
        <form onSubmit={handleCreateStudent} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0f2942]">Register New Student</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              placeholder="Full Name *"
              value={newStudent.fullName}
              onChange={(e) => setNewStudent({ ...newStudent, fullName: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={newStudent.email}
              onChange={(e) => setNewStudent({ ...newStudent, email: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="tel"
              placeholder="Phone"
              value={newStudent.phone}
              onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Qualification"
              value={newStudent.educationalQualification}
              onChange={(e) => setNewStudent({ ...newStudent, educationalQualification: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={newStudent.courseId}
              onChange={(e) => setNewStudent({ ...newStudent, courseId: e.target.value })}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Initial Course (Optional)</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Batch Code"
              value={newStudent.batchCode}
              onChange={(e) => setNewStudent({ ...newStudent, batchCode: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">
            Create Student
          </button>
        </form>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search students by name, email, or enrollment no..."
          className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Enrollment No</th>
              <th className="px-4 py-3">Student</th>
              <th className="px-4 py-3">Enrolled Courses</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {students.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0f2942]">{s.enrollment_no}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{s.full_name}</p>
                  <p className="text-xs text-slate-500">{s.email} • {s.phone || '—'}</p>
                </td>
                <td className="px-4 py-3 text-xs">
                  {(s.enrollments || []).length === 0 ? (
                    <span className="text-slate-400">Not enrolled</span>
                  ) : (
                    s.enrollments.map((e) => (
                      <div key={e.enrollment_id} className="mb-1">
                        <span className="font-medium text-slate-800">{e.course_title}</span>{' '}
                        <span className="text-slate-500">({e.batch_code} • {e.progress_percent}%)</span>
                      </div>
                    ))
                  )}
                </td>
                <td className="px-4 py-3"><StatusBadge status={s.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setEnrollModal(s);
                      setEnrollForm({
                        courseId: courses[0]?.id ? String(courses[0].id) : '',
                        batchCode: 'BATCH-01',
                        progressPercent: 50,
                        assessmentScore: '',
                        assessmentGrade: '',
                        status: 'enrolled',
                      });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-50"
                  >
                    <UserCheck className="h-3.5 w-3.5" /> Enroll / Grade
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Issue Certificate */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
        <h3 className="flex items-center gap-2 text-base font-bold text-[#0f2942]">
          <Award className="h-5 w-5 text-[#b97d1d]" /> Issue Student Certificate
        </h3>
        <form onSubmit={handleIssueCert} className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          <select
            required
            value={certForm.studentId}
            onChange={(e) => setCertForm({ ...certForm, studentId: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Select Student *</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>{s.full_name} ({s.enrollment_no})</option>
            ))}
          </select>
          <select
            required
            value={certForm.courseId}
            onChange={(e) => setCertForm({ ...certForm, courseId: e.target.value })}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Select Course *</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <input
            type="text"
            required
            placeholder="Grade (e.g. A)"
            value={certForm.grade}
            onChange={(e) => setCertForm({ ...certForm, grade: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Remarks"
            value={certForm.remarks}
            onChange={(e) => setCertForm({ ...certForm, remarks: e.target.value })}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">
            Issue Certificate
          </button>
        </form>

        {certificates.length > 0 && (
          <div className="pt-3 border-t border-slate-100 text-xs space-y-1.5">
            <p className="font-semibold text-slate-600">Recently Issued Certificates:</p>
            {certificates.map((cert) => (
              <div key={cert.id} className="flex flex-wrap justify-between bg-slate-50 rounded px-3 py-2">
                <span><strong>{cert.student_name}</strong> — {cert.course_title} ({cert.grade})</span>
                <span className="font-mono text-[#0f2942]">{cert.certificate_code}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Enroll Modal */}
      {enrollModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setEnrollModal(null)}
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-[#0f2942]">Enroll / Update Grade: {enrollModal.full_name}</h3>
            <form onSubmit={handleEnrollSave} className="space-y-3">
              <select
                required
                value={enrollForm.courseId}
                onChange={(e) => setEnrollForm({ ...enrollForm, courseId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="Batch Code"
                value={enrollForm.batchCode}
                onChange={(e) => setEnrollForm({ ...enrollForm, batchCode: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Progress %</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={enrollForm.progressPercent}
                    onChange={(e) => setEnrollForm({ ...enrollForm, progressPercent: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Score (0-100)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={enrollForm.assessmentScore}
                    onChange={(e) => setEnrollForm({ ...enrollForm, assessmentScore: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Grade (A+, A, B)"
                  value={enrollForm.assessmentGrade}
                  onChange={(e) => setEnrollForm({ ...enrollForm, assessmentGrade: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <select
                  value={enrollForm.status}
                  onChange={(e) => setEnrollForm({ ...enrollForm, status: e.target.value })}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="enrolled">Enrolled</option>
                  <option value="completed">Completed</option>
                  <option value="dropped">Dropped</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEnrollModal(null)} className="rounded-lg border px-4 py-2 text-xs font-semibold">
                  Cancel
                </button>
                <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">
                  Save Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
