import { useEffect, useState } from 'react';
import { CheckCircle, Edit2, Plus, Trash2 } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { VerificationBadge, StatusBadge } from '../../components/ui/Badge';

const EMPTY_COURSE = {
  title: '',
  category: 'Information Technology',
  shortDescription: '',
  description: '',
  duration: '3 Months',
  mode: 'Offline',
  eligibility: '10+2 or equivalent',
  skillsCovered: '',
  learningOutcomes: '',
  toolsTaught: '',
  careerOpportunities: '',
  facultyId: '',
  isFeatured: true,
  isVerified: false,
  status: 'active',
};

export function AdminCoursesTab() {
  const toast = useToast();
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [imageFile, setImageFile] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [cRes, fRes] = await Promise.all([
        api.get('/courses?includeAll=true&limit=50'),
        api.get('/community/faculty'),
      ]);
      setCourses(cRes.data.items || []);
      setFaculty(fRes.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_COURSE);
    setImageFile(null);
    setShowForm(true);
  };

  const openEdit = (c) => {
    setEditing(c.id);
    setForm({
      title: c.title,
      category: c.category,
      shortDescription: c.short_description,
      description: c.description,
      duration: c.duration,
      mode: c.mode,
      eligibility: c.eligibility,
      skillsCovered: (c.skills_covered || []).join(', '),
      learningOutcomes: (c.learning_outcomes || []).join(', '),
      toolsTaught: (c.tools_taught || []).join(', '),
      careerOpportunities: (c.career_opportunities || []).join(', '),
      facultyId: c.faculty_id ? String(c.faculty_id) : '',
      isFeatured: c.is_featured,
      isVerified: c.is_verified,
      status: c.status,
    });
    setImageFile(null);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (imageFile) fd.append('image', imageFile);

      if (editing) {
        await api.put(`/courses/${editing}`, fd);
        toast.success('Course updated.');
      } else {
        await api.post('/courses', fd);
        toast.success('Course created.');
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.message || 'Failed to save course.');
    } finally {
      setSaving(false);
    }
  };

  const toggleVerify = async (c) => {
    try {
      await api.put(`/courses/${c.id}`, { isVerified: !c.is_verified });
      toast.success(c.is_verified ? 'Course marked as unverified sample.' : 'Course verified for public display!');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this course permanently?')) return;
    try {
      await api.delete(`/courses/${id}`);
      toast.success('Course deleted.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0f2942]">Courses &amp; Programs Management</h2>
          <p className="text-xs text-slate-500">
            Add, edit, verify, or archive skill programmes. Unverified courses display as editable sample programs.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163b5f]"
        >
          <Plus className="h-4 w-4" /> Add Course
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <h3 className="text-base font-bold text-[#0f2942]">
            {editing ? 'Edit Course' : 'Create New Course'}
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
              <input
                type="text"
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description *</label>
            <input
              type="text"
              required
              value={form.shortDescription}
              onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Curriculum Description *</label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Duration *</label>
              <input
                type="text"
                required
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Offline">Offline</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Online">Online</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Lead Trainer</label>
              <select
                value={form.facultyId}
                onChange={(e) => setForm({ ...form, facultyId: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="">Unassigned</option>
                {faculty.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Eligibility *</label>
              <input
                type="text"
                required
                value={form.eligibility}
                onChange={(e) => setForm({ ...form, eligibility: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Course Cover Image (Optional)</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Skills Covered (comma-separated)</label>
              <input
                type="text"
                value={form.skillsCovered}
                onChange={(e) => setForm({ ...form, skillsCovered: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tools Taught (comma-separated)</label>
              <input
                type="text"
                value={form.toolsTaught}
                onChange={(e) => setForm({ ...form, toolsTaught: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Learning Outcomes (comma-separated)</label>
              <input
                type="text"
                value={form.learningOutcomes}
                onChange={(e) => setForm({ ...form, learningOutcomes: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Career Opportunities (comma-separated)</label>
              <input
                type="text"
                value={form.careerOpportunities}
                onChange={(e) => setForm({ ...form, careerOpportunities: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-slate-700">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
              />
              Featured on Home Page
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isVerified}
                onChange={(e) => setForm({ ...form, isVerified: e.target.checked })}
              />
              Verified Official Program
            </label>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white"
            >
              {saving ? 'Saving...' : 'Save Course'}
            </button>
          </div>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Course</th>
              <th className="px-4 py-3">Duration / Mode</th>
              <th className="px-4 py-3">Verification</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {courses.map((c) => (
              <tr key={c.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#0f2942]">{c.title}</p>
                  <p className="text-xs text-slate-500">{c.category}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-600">
                  {c.duration} • {c.mode}
                </td>
                <td className="px-4 py-3">
                  <VerificationBadge verified={c.is_verified} sampleLabel="Sample" />
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={c.status} />
                </td>
                <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => toggleVerify(c)}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                    title="Toggle official verification"
                  >
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-600" />
                    {c.is_verified ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs font-medium hover:bg-slate-50"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id)}
                    className="inline-flex items-center gap-1 rounded border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
