import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Lock, LogIn, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

const DEMO_ACCOUNTS = [
  { label: 'Student Demo', email: 'student@wcsc-demo.org', pass: 'Student@1234' },
  { label: 'Trainer Demo', email: 'trainer@wcsc-demo.org', pass: 'Trainer@1234' },
  { label: 'Admin Demo', email: 'admin@wcsc-demo.org', pass: 'Admin@1234' },
  { label: 'Super Admin Demo', email: 'superadmin@wcsc-demo.org', pass: 'SuperAdmin@123' },
];

export function PortalLoginPage() {
  useDocumentMeta({
    title: 'Portal Login',
    description: 'Sign in to the Sun Foundation – WCSC Student Portal or Administrative Console.',
  });

  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.user.full_name}`);
      const fromPath = location.state?.from?.pathname;
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else {
        navigate(data.user.role === 'student' ? '/student' : '/admin', { replace: true });
      }
    } catch (err) {
      toast.error(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-xs">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0f2942] text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#0f2942]">WCSC Portal Sign In</h1>
              <p className="text-xs text-slate-500">Students, Trainers &amp; Administration</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0f2942] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:border-[#0f2942] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 w-full rounded-lg bg-[#0f2942] py-2.5 text-sm font-semibold text-white hover:bg-[#163b5f] disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing In...' : 'Sign In to Portal'}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-600">
            New student?{' '}
            <Link to="/portal/register" className="font-semibold text-[#0f2942] hover:underline">
              Create a Student Account
            </Link>
          </p>
        </div>

        {/* Development Quick-Fill Helper */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold text-[#0f2942] mb-2">
            <ShieldCheck className="h-4 w-4 text-[#b97d1d]" /> Seeded Demo Accounts (Local Testing)
          </p>
          <p className="text-[11px] text-slate-500 mb-3">
            Click any role below to populate test credentials from <code className="font-mono">seed.sql</code>. Remove or change passwords before production deployment.
          </p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setEmail(acc.email);
                  setPassword(acc.pass);
                }}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-left text-xs hover:bg-slate-100"
              >
                <span className="block font-semibold text-[#0f2942]">{acc.label}</span>
                <span className="block text-[10px] text-slate-500 truncate">{acc.email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
