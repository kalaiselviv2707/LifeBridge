import { STATUS_BADGE_CLASSES, URGENCY_BADGE_CLASSES } from '../utils/constants';

export const StatusBadge = ({ status }) => {
  const cls = STATUS_BADGE_CLASSES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${cls}`}>
      {status}
    </span>
  );
};

export const UrgencyBadge = ({ urgency }) => {
  const cls = URGENCY_BADGE_CLASSES[urgency] || 'bg-slate-100 text-slate-700';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
      {urgency}
    </span>
  );
};
