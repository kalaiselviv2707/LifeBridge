export const ROLE_DASHBOARD_MAP = {
  PUBLIC: '/public/reports',
  AMBULANCE_OPERATOR: '/ambulance/dashboard',
  HOSPITAL_ADMIN: '/hospital/dashboard',
  SUPER_ADMIN: '/admin/dashboard'
};

export const ROLE_LABELS = {
  PUBLIC: 'Public User',
  AMBULANCE_OPERATOR: 'Ambulance Operator',
  HOSPITAL_ADMIN: 'Hospital Administrator',
  SUPER_ADMIN: 'Super Administrator'
};

export const DEFAULT_TN_CENTER = [11.1271, 78.6569]; // Tamil Nadu center
export const CHENNAI_CENTER = [13.0827, 80.2707];

export const STATUS_BADGE_CLASSES = {
  REPORTED: 'bg-red-100 text-red-700 border-red-200',
  ASSIGNED: 'bg-amber-100 text-amber-800 border-amber-200',
  DISPATCHED: 'bg-blue-100 text-blue-700 border-blue-200',
  ARRIVED: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  TRANSPORTING: 'bg-purple-100 text-purple-700 border-purple-200',
  COMPLETED: 'bg-green-100 text-green-700 border-green-200',
  CANCELLED: 'bg-slate-100 text-slate-600 border-slate-200',
  AVAILABLE: 'bg-green-100 text-green-700 border-green-200',
  READY: 'bg-green-100 text-green-700 border-green-200',
  LIMITED: 'bg-amber-100 text-amber-800 border-amber-200',
  FULL: 'bg-red-100 text-red-700 border-red-200',
  OFFLINE: 'bg-slate-100 text-slate-600 border-slate-200'
};

export const URGENCY_BADGE_CLASSES = {
  LOW: 'bg-slate-100 text-slate-700',
  MEDIUM: 'bg-amber-100 text-amber-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-700 font-semibold'
};

export const exportToCsv = (filename, rows) => {
  if (!rows || !rows.length) return;
  const headers = Object.keys(rows[0]);
  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      headers
        .map((field) => {
          const val = row[field] ?? '';
          const escaped = String(val).replace(/"/g, '""');
          return `"${escaped}"`;
        })
        .join(',')
    )
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
