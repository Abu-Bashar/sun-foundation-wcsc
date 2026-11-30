import { useEffect, useState } from 'react';
import { Globe, Shield } from 'lucide-react';
import { api } from '../../services/api';
import { useSiteContent } from '../../context/SiteContentContext';
import { useToast } from '../../context/ToastContext';
import { VerificationBadge } from '../../components/ui/Badge';

export function AdminCmsTab() {
  const toast = useToast();
  const { reloadSiteContent } = useSiteContent();
  const [sections, setSections] = useState([]);
  const [activeKey, setActiveKey] = useState('institution_contact');
  const [jsonText, setJsonText] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/public/site-content');
      const items = res.data.items || [];
      setSections(items);
      const current = items.find((i) => i.section_key === activeKey) || items[0];
      if (current) {
        setActiveKey(current.section_key);
        setJsonText(JSON.stringify(current.content, null, 2));
        setIsVerified(current.is_verified);
      }
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSelect = (sec) => {
    setActiveKey(sec.section_key);
    setJsonText(JSON.stringify(sec.content, null, 2));
    setIsVerified(sec.is_verified);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      toast.error('Invalid JSON format. Please check brackets and quotes.');
      return;
    }
    try {
      await api.put(`/public/site-content/${activeKey}`, {
        content: parsed,
        isVerified,
      });
      toast.success('Website content updated and saved to PostgreSQL.');
      await reloadSiteContent();
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2942]">
          <Globe className="h-5 w-5 text-[#b97d1d]" /> Website Content &amp; Verification CMS
        </h2>
        <p className="text-xs text-slate-500">
          Replace placeholder addresses, contact info, Google Maps embed URL/query, mission text, and placement metrics with verified institutional data.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          {sections.map((sec) => (
            <button
              key={sec.section_key}
              type="button"
              onClick={() => handleSelect(sec)}
              className={`w-full rounded-xl border p-4 text-left transition-colors ${
                activeKey === sec.section_key
                  ? 'border-[#0f2942] bg-white shadow-xs'
                  : 'border-slate-200 bg-slate-50 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold text-[#0f2942]">{sec.title}</span>
              </div>
              <div className="mt-2">
                <VerificationBadge verified={sec.is_verified} sampleLabel="Unverified Placeholder" />
              </div>
            </button>
          ))}
        </div>

        <form onSubmit={handleSave} className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#0f2942]">Editing Section: <code className="font-mono">{activeKey}</code></h3>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isVerified}
                onChange={(e) => setIsVerified(e.target.checked)}
              />
              Mark Content as Officially Verified
            </label>
          </div>
          <textarea
            rows={16}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 focus:border-[#0f2942] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#0f2942] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#163b5f]"
          >
            Save Content Section
          </button>
        </form>
      </div>
    </div>
  );
}

export function AdminUsersTab() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'trainer', phone: '' });

  const load = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsers(res.data || []);
    } catch (err) {
      toast.error(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/users', form);
      toast.success('Staff account created.');
      setForm({ fullName: '', email: '', password: '', role: 'trainer', phone: '' });
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUpdate = async (id, patch) => {
    try {
      await api.patch(`/admin/users/${id}`, patch);
      toast.success('User permissions updated.');
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-xl font-bold text-[#0f2942]">
          <Shield className="h-5 w-5 text-[#b97d1d]" /> User &amp; Role-Based Access Control (Super Admin)
        </h2>
        <p className="text-xs text-slate-500">Manage Super Admins, Administrators, Trainers, and Student account status.</p>
      </div>

      <form onSubmit={handleCreate} className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h3 className="text-sm font-bold text-[#0f2942]">Create Staff / Trainer Account</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
          <input type="text" required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="email" required placeholder="Email *" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <input type="password" required minLength={8} placeholder="Password (min 8) *" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
            <option value="trainer">Trainer</option>
            <option value="admin">Administrator</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <button type="submit" className="rounded-lg bg-[#0f2942] px-4 py-2 text-xs font-semibold text-white">Create User</button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Account Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#0f2942]">{u.full_name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={u.role}
                    onChange={(e) => handleUpdate(u.id, { role: e.target.value })}
                    className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                  >
                    <option value="super_admin">super_admin</option>
                    <option value="admin">admin</option>
                    <option value="trainer">trainer</option>
                    <option value="student">student</option>
                  </select>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleUpdate(u.id, { isActive: !u.is_active })}
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      u.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {u.is_active ? 'Active' : 'Disabled'}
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
