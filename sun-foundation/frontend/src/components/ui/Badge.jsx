export function VerificationBadge({ verified, sampleLabel = 'Editable Sample' }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
        Verified
      </span>
    );
  }
  return (
    <span
      title="This content is a sample placeholder and awaits verification by the institute administrator."
      className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 border border-amber-200"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      {sampleLabel}
    </span>
  );
}

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  under_review: 'bg-sky-50 text-sky-800 border-sky-200',
  approved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  enrolled: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  completed: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  rejected: 'bg-rose-50 text-rose-800 border-rose-200',
  waitlisted: 'bg-slate-100 text-slate-700 border-slate-300',
  open: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  closed: 'bg-slate-100 text-slate-700 border-slate-300',
  new: 'bg-amber-50 text-amber-800 border-amber-200',
  in_progress: 'bg-sky-50 text-sky-800 border-sky-200',
  resolved: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  present: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  late: 'bg-amber-50 text-amber-800 border-amber-200',
  absent: 'bg-rose-50 text-rose-800 border-rose-200',
  excused: 'bg-slate-100 text-slate-700 border-slate-300',
  submitted: 'bg-sky-50 text-sky-800 border-sky-200',
  graded: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  draft: 'bg-slate-100 text-slate-700 border-slate-300',
};

export function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const cls = STATUS_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';
  const label = String(status || '').replace(/_/g, ' ');
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${cls}`}>
      {label}
    </span>
  );
}
