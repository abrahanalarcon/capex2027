import { useMemo, useState } from 'react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { FolderKanban, Clock, PlayCircle, DollarSign, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCapex } from '../context/CapexContext';
import KpiCard from '../components/KpiCard';

const COLORS = ['#1E6BB8', '#22C55E', '#F59E0B', '#8B5CF6', '#00A3E0', '#EF4444'];

export default function Dashboard() {
  const [filtro, setFiltro] = useState('Todos');
  const [q, setQ] = useState('');

  const { datos, loading, error } = useCapex();

  // ✅ useMemo SIEMPRE antes de cualquier return condicional
  const porArea = useMemo(() => {
    const map = {};
    (datos || []).forEach((d) => {
      const k = d.area || 'Sin área';
      map[k] = (map[k] || 0) + (d.montoUSD || 0);
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .filter((x) => x.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [datos]);

  // ✅ Returns condicionales después de todos los hooks
  if (loading) return <div className="p-6">Cargando Excel...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  const total = datos.length;
  const enEjecucion = datos.filter((d) => d.estatus === 'En ejecución').length;
  const enPlanif = datos.filter(
    (d) => d.estatus === 'Idea' || d.estatus === 'Cotizado'
  ).length;
  const presupuesto = datos.reduce((s, d) => s + (d.montoUSD || 0), 0);

  const pctPlanif = total ? ((enPlanif / total) * 100).toFixed(1) : '0.0';
  const pctEjec = total ? ((enEjecucion / total) * 100).toFixed(1) : '0.0';

  const filtrados = datos.filter((d) => {
    const okEstado = filtro === 'Todos' || d.estatus === filtro;
    const okQ =
      !q ||
      [d.id, d.descripcion, d.area, d.proveedor]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase());
    return okEstado && okQ;
  });

  return (
    <div className="p-6 space-y-5 bg-slate-50 min-h-screen">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Dashboard Ejecutivo CAPEX — Departamento de Eléctrica
          </h1>
          <p className="text-xs text-slate-500">
            Inicio / CAPEX / Departamento de Eléctrica — AES Terminal LNG
          </p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-2.5 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar proyectos, áreas, proveedores..."
            className="pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg w-72"
          />
        </div>
      </header>

      <div className="grid grid-cols-4 gap-4">
        <KpiCard icon={FolderKanban} label="Total Proyectos Eléctricos" value={total} sub={`${enPlanif} en planificación`} accent="blue" />
        <KpiCard icon={Clock} label="En Planificación / Ingeniería" value={enPlanif} sub={`${pctPlanif}% del total`} accent="amber" />
        <KpiCard icon={PlayCircle} label="En Ejecución" value={enEjecucion} sub={`${pctEjec}% en ejecución`} accent="green" />
        <KpiCard icon={DollarSign} label="Presupuesto CAPEX Eléctrica" value={`$${(presupuesto / 1e6).toFixed(2)}M USD`} sub={`${datos.filter((d) => d.montoUSD).length} proyectos con monto`} accent="cyan" />
      </div>

            <div className="grid grid-cols-2 gap-4">
        {/* Donut mejorado */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Presupuesto por Área / Activo
          </h3>
          <div className="relative h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porArea}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={2}
                  stroke="#fff"
                  strokeWidth={2}
                >
                  {porArea.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v, name) => [`$${v.toLocaleString()} USD`, name]}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Texto central */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="text-2xl font-bold text-slate-800">
                ${(presupuesto / 1e6).toFixed(2)}M
              </div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400">
                Total USD
              </div>
            </div>
          </div>

          {/* Leyenda debajo del donut */}
          <ul className="mt-3 space-y-1.5">
            {porArea.map((a, i) => {
              const pct = presupuesto ? ((a.value / presupuesto) * 100).toFixed(1) : '0.0';
              return (
                <li key={a.name} className="flex items-center gap-2 text-xs">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ background: COLORS[i % COLORS.length] }}
                  />
                  <span className="flex-1 truncate text-slate-600" title={a.name}>
                    {a.name}
                  </span>
                  <span className="text-slate-400 whitespace-nowrap">
                    {pct}% · ${(a.value / 1000).toFixed(0)}k
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Barras horizontales mejoradas */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Presupuesto por Área (USD)
          </h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={porArea}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: '#94a3b8' }}
                tickFormatter={(v) => `$${(v / 1e3).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 10, fill: '#64748b' }}
                width={130}
                tickFormatter={(v) => (v.length > 22 ? v.slice(0, 22) + '…' : v)}
              />
              <Tooltip
                formatter={(v) => [`$${v.toLocaleString()} USD`, 'Presupuesto']}
                labelFormatter={(l) => l}
              />
              <Bar
                dataKey="value"
                fill="#1E6BB8"
                radius={[0, 6, 6, 0]}
                barSize={22}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Tabla de Seguimiento — CAPEX Departamento de Eléctrica
          </h3>
          <div className="flex gap-2 text-xs">
            {['Todos', 'En ejecución', 'Idea', 'Cotizado'].map((f) => (
              <button
                key={f}
                onClick={() => setFiltro(f)}
                className={`px-2 py-1 rounded ${
                  filtro === f ? 'bg-aes-blue text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <table className="w-full text-xs">
          <thead className="text-slate-500 border-b">
            <tr>
              <th className="text-left py-2">ID</th>
              <th className="text-left">Proyecto</th>
              <th className="text-left">Área</th>
              <th className="text-right">Presupuesto</th>
              <th className="text-left">Estado</th>
              <th className="text-left">Responsable</th>
            </tr>
          </thead>
          <tbody>
            {filtrados.map((d) => (
              <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-2 font-mono text-slate-500">{d.id}</td>
                <td className="max-w-xs truncate">
                  <Link to={`/proyecto/${d.id}`} className="text-aes-blue hover:underline">
                    {d.descripcion || '(sin descripción)'}
                  </Link>
                </td>
                <td className="truncate max-w-[160px]" title={d.area}>{d.area || '—'}</td>
                <td className="text-right">
                  {d.montoUSD ? `$${d.montoUSD.toLocaleString()}` : d.montoTexto || '—'}
                </td>
                <td>
                  <span className={`px-2 py-0.5 rounded-full ${
                    d.estatus === 'En ejecución' ? 'bg-green-100 text-green-700' :
                    d.estatus === 'Cotizado' ? 'bg-blue-100 text-blue-700' :
                    d.estatus === 'Idea' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {d.estatus}
                  </span>
                </td>
                <td>{d.responsable || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}