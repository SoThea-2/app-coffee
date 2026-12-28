const STATUS_STYLES = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 border-sky-200',
  Preparing: 'bg-orange-50 text-orange-800 border-orange-200',
  Ready: 'bg-violet-50 text-violet-800 border-violet-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};

const DOT_STYLES = {
  Pending: 'bg-amber-500',
  Confirmed: 'bg-sky-500',
  Preparing: 'bg-orange-500',
  Ready: 'bg-violet-500',
  Completed: 'bg-emerald-500',
  Cancelled: 'bg-rose-500',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-cream-200 text-espresso-700 border-cream-300';
  const dot = DOT_STYLES[status] || 'bg-espresso-400';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
}
