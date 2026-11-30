import { useEffect, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/ui/Badge';
import { Pagination } from '../../components/ui/Pagination';

export function AdminAdmissionsTab() {
  const toast = useToast();
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState('');

  const load = async () => {
    try {
      const params = new URLSearchParams({ page: String(page), limit: '15' });
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      const res = await api.get(`/admissions?${params.toString()}`);
      setApplications(res.data.items || []);
      setPagination(res.data.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter, search, page]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await api.patch(`/admissions/${id}/status`, {
        status: newStatus,
        adminRemarks: remarks || undefined,
      });
      toast.success(`Application marked as ${newStatus}.`);
      setSelected(null);
      setRemarks('');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleExport = async () => {
    try {
      await api.download(`/admissions/export?status=${statusFilter}`, 'wcsc-applications.csv');
      toast.success('Exported applications CSV.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#0f2942]">Admission Applications</h2>
          <p className="text-xs text-slate-500">Review applicant details, approve or reject applications, and export CSV records.</p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-[#0f2942] hover:bg-slate-50"
        >
          <Download className="h-4 w-4" /> Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by applicant name, email, or reference code..."
            className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="under_review">Under Review</option>
          <option value="approved">Approved</option>
          <option value="waitlisted">Waitlisted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Reference</th>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Course Preference</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {applications.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3 font-mono text-xs font-semibold text-[#0f2942]">
                  {a.reference_code}
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{a.full_name}</p>
                  <p className="text-xs text-slate-500">{a.email} • {a.mobile_number}</p>
                </td>
                <td className="px-4 py-3 text-xs text-slate-700">{a.course_preference}</td>
                <td className="px-4 py-3"><StatusBadge status={a.status} /></td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(a);
                      setRemarks(a.admin_remarks || '');
                    }}
                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0f2942] hover:bg-slate-50"
                  >
                    Inspect / Decide
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination page={pagination.page} totalPages={pagination.totalPages} onPageChange={setPage} />

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-6 space-y-4 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-[#b97d1d]">
                {selected.reference_code}
              </span>
              <StatusBadge status={selected.status} />
            </div>
            <h3 className="text-lg font-bold text-[#0f2942]">{selected.full_name}</h3>
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
              <p><strong>DOB:</strong> {selected.date_of_birth?.slice(0, 10)}</p>
              <p><strong>Phone:</strong> {selected.mobile_number}</p>
              <p className="col-span-2"><strong>Email:</strong> {selected.email}</p>
              <p className="col-span-2"><strong>Qualification:</strong> {selected.educational_qualification}</p>
              <p className="col-span-2"><strong>Course:</strong> {selected.course_preference}</p>
              <p className="col-span-2"><strong>Address:</strong> {selected.address}</p>
              {selected.previous_experience && (
                <p className="col-span-2"><strong>Experience:</strong> {selected.previous_experience}</p>
              )}
              {selected.additional_info && (
                <p className="col-span-2"><strong>Additional Info:</strong> {selected.additional_info}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Administrator Remarks
              </label>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Notes visible on applicant status tracker..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => handleStatusUpdate(selected.id, 'under_review')}
                className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800"
              >
                Under Review
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate(selected.id, 'waitlisted')}
                className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Waitlist
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate(selected.id, 'rejected')}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => handleStatusUpdate(selected.id, 'approved')}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Approve Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
