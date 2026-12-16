const StatCard = ({ title, value, subtitle, icon: Icon, accent = 'blue' }) => {
  const accentMap = {
    blue: 'bg-blue-50 text-[#2563EB]',
    red: 'bg-red-50 text-[#DC2626]',
    green: 'bg-green-50 text-[#16A34A]',
    amber: 'bg-amber-50 text-amber-600',
    navy: 'bg-slate-100 text-[#101B2D]'
  };

  return (
    <div className="bg-white rounded-xl p-5 shadow-sm border border-slate-200/80 flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <p className="mt-2 text-2xl font-bold text-[#101B2D]">{value}</p>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-lg ${accentMap[accent] || accentMap.blue}`}>
          <Icon className="w-5 h-5" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
