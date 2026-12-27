export default function KpiCard({ icon: Icon, label, value, sub, accent = 'blue' }) {
  const accents = {
    blue: 'text-aes-blue bg-aes-blue/10',
    green: 'text-aes-green bg-aes-green/10',
    amber: 'text-aes-amber bg-aes-amber/10',
    cyan: 'text-aes-cyan bg-aes-cyan/10',
  };
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-slate-500">{label}</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{value}</div>
          {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
        </div>
        {Icon && (
          <div className={`p-2 rounded-lg ${accents[accent]}`}>
            <Icon size={18} />
          </div>
        )}
      </div>
    </div>
  );
}