import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, PieChart, Pie, Legend,
} from 'recharts';
import {
  DollarSign, TrendingUp, AlertTriangle, Award,
  Download, Sliders, ArrowUpDown, Percent,
} from 'lucide-react';
import { useCapex } from '../context/CapexContext';
import KpiCard from '../components/KpiCard';

const COLORS = ['#1E6BB8', '#22C55E', '#F59E0B', '#8B5CF6', '#00A3E0', '#EF4444', '#64748B'];

export default function AnalisisFinanciero() {
  const { datos, loading, error } = useCapex();
  const [contingencia, setContingencia] = useState(0); // % ajuste simulado

  // --- Hooks siempre antes de returns condicionales ---
  const conMonto = useMemo(
    () => (datos || []).filter((d) => typeof d.montoUSD === 'number' && d.montoUSD > 0),
    [datos]
  );
  const sinMonto = useMemo(
    () => (datos || []).filter((d) => d.montoUSD == null),
    [datos]
  );

  const totalCuantificado = useMemo(
    () => conMonto.reduce((s, d) => s + d.montoUSD, 0),
    [conMonto]
  );

  const totalConContingencia = useMemo(
    () => totalCuantificado * (1 + contingencia / 100),
    [totalCuantificado, contingencia]
  );

  // Agrupación por estatus
  const porEstatus = useMemo(() => {
    const map = {};
    (datos || []).forEach((d) => {
      const k = d.estatus || 'Sin estatus';
      if (!map[k]) map[k] = { name: k, cantidad: 0, monto: 0, conMonto: 0 };
      map[k].cantidad += 1;
      if (typeof d.montoUSD === 'number') {
        map[k].monto += d.montoUSD;
        map[k].conMonto += 1;
      }
    });
    return Object.values(map).sort((a, b) => b.monto - a.monto);
  }, [datos]);

  // Agrupación por prioridad
  const porPrioridad = useMemo(() => {
    const map = {};
    (datos || []).forEach((d) => {
      const k = d.prioridad || 'Sin prioridad';
      if (!map[k]) map[k] = { name: k, cantidad: 0, monto: 0 };
      map[k].cantidad += 1;
      map[k].monto += d.montoUSD || 0;
    });
    return Object.values(map).sort((a, b) => b.monto - a.monto);
  }, [datos]);

  // Top 8 proyectos por monto
  const topProyectos = useMemo(
    () =>
      [...conMonto]
        .sort((a, b) => b.montoUSD - a.montoUSD)
        .slice(0, 8)
        .map((d) => ({
          name: d.id,
          label: d.area || d.descripcion,
          monto: d.montoUSD,
          estatus: d.estatus,
        })),
    [conMonto]
  );

  // Distribución por rangos de inversión
  const rangos = useMemo(() => {
    const buckets = [
      { name: '< $10k', min: 0, max: 10000, cantidad: 0, monto: 0 },
      { name: '$10k – $50k', min: 10000, max: 50000, cantidad: 0, monto: 0 },
      { name: '$50k – $150k', min: 50000, max: 150000, cantidad: 0, monto: 0 },
      { name: '$150k – $500k', min: 150000, max: 500000, cantidad: 0, monto: 0 },
      { name: '> $500k', min: 500000, max: Infinity, cantidad: 0, monto: 0 },
    ];
    conMonto.forEach((d) => {
      const b = buckets.find((x) => d.montoUSD >= x.min && d.montoUSD < x.max);
      if (b) {
        b.cantidad += 1;
        b.monto += d.montoUSD;
      }
    });
    return buckets;
  }, [conMonto]);

  // Proyectos con alertas financieras
  const alertasFinancieras = useMemo(
    () =>
      (datos || []).filter((d) => {
        const a = (d.alertas || []).join(' ').toLowerCase();
        return (
          d.montoUSD == null ||
          a.includes('monto') ||
          a.includes('inconsistencia') ||
          a.includes('pendiente')
        );
      }),
    [datos]
  );

  // Área con mayor inversión
  const areaTop = useMemo(() => {
    const map = {};
    conMonto.forEach((d) => {
      const k = d.area || 'Sin área';
      map[k] = (map[k] || 0) + d.montoUSD;
    });
    const arr = Object.entries(map).sort((a, b) => b[1] - a[1]);
    return arr[0] ? { nombre: arr[0][0], monto: arr[0][1] } : null;
  }, [conMonto]);

  if (loading) return <div className="p-6">Cargando Excel...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  const promedio = conMonto.length ? totalCuantificado / conMonto.length : 0;

  const exportarAnalisis = () => {
    const wb = XLSX.utils.book_new();

    const resumen = [
      { Indicador: 'Total proyectos (hoja Eléctrica)', Valor: datos.length },
      { Indicador: 'Proyectos con monto numérico', Valor: conMonto.length },
      { Indicador: 'Proyectos sin monto numérico', Valor: sinMonto.length },
      { Indicador: 'Presupuesto cuantificado (USD)', Valor: totalCuantificado },
      { Indicador: 'Contingencia simulada (%)', Valor: contingencia },
      { Indicador: 'Presupuesto con contingencia (USD)', Valor: totalConContingencia },
      { Indicador: 'Promedio por proyecto (USD)', Valor: promedio },
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(resumen), 'Resumen');

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(porEstatus.map((e) => ({
        Estatus: e.name,
        Cantidad: e.cantidad,
        'Monto (USD)': e.monto,
      }))),
      'Por Estatus'
    );

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(porPrioridad.map((p) => ({
        Prioridad: p.name,
        Cantidad: p.cantidad,
        'Monto (USD)': p.monto,
      }))),
      'Por Prioridad'
    );

    XLSX.utils.book_append_sheet(
      wb,
      XLSX.utils.json_to_sheet(
        alertasFinancieras.map((d) => ({
          ID: d.id,
          Área: d.area,
          Descripción: d.descripcion,
          'Monto USD': d.montoUSD,
          'Texto monto': d.montoTexto,
          Alertas: (d.alertas || []).join(' | '),
        }))
      ),
      'Alertas Financieras'
    );

    XLSX.writeFile(wb, `Analisis_Financiero_CAPEX_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="p-6 space-y-5 bg-slate-50 min-h-screen">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Análisis Financiero CAPEX — Departamento de Eléctrica
          </h1>
          <p className="text-xs text-slate-500">
            Distribución presupuestaria, escenarios y control de calidad de montos
          </p>
        </div>
        <button
          onClick={exportarAnalisis}
          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2"
        >
          <Download size={14} /> Exportar análisis (.xlsx)
        </button>
      </header>

      {/* KPIs principales */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          icon={DollarSign}
          label="Presupuesto Cuantificado"
          value={`$${(totalCuantificado / 1e6).toFixed(2)}M USD`}
          sub={`${conMonto.length} proyectos con monto numérico`}
          accent="blue"
        />
        <KpiCard
          icon={TrendingUp}
          label="Monto Promedio por Proyecto"
          value={`$${promedio.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD`}
          sub="Sobre proyectos cuantificados"
          accent="cyan"
        />
        <KpiCard
          icon={AlertTriangle}
          label="Sin Monto Numérico"
          value={sinMonto.length}
          sub={`${alertasFinancieras.length} con alertas financieras`}
          accent="amber"
        />
        <KpiCard
          icon={Award}
          label="Mayor Inversión"
          value={areaTop ? `$${(areaTop.monto / 1e3).toFixed(0)}k` : '—'}
          sub={areaTop ? areaTop.nombre.slice(0, 38) : 'Sin datos'}
          accent="green"
        />
      </div>

      {/* Simulador de escenario */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sliders size={18} className="text-aes-blue" />
            <div>
              <div className="text-sm font-semibold text-slate-700">
                Simulador de escenario presupuestario
              </div>
              <div className="text-xs text-slate-500">
                Aplica un porcentaje de contingencia o recorte al presupuesto cuantificado
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <input
              type="range"
              min={-30}
              max={50}
              step={1}
              value={contingencia}
              onChange={(e) => setContingencia(Number(e.target.value))}
              className="flex-1 accent-aes-blue"
            />
            <div className="text-right min-w-[140px]">
              <div className={`text-xl font-bold ${contingencia >= 0 ? 'text-aes-blue' : 'text-red-600'}`}>
                {contingencia >= 0 ? '+' : ''}{contingencia}%
              </div>
              <div className="text-[11px] text-slate-400">
                Total: ${totalConContingencia.toLocaleString(undefined, { maximumFractionDigits: 0 })} USD
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Gráficos: Estatus y Prioridad */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Presupuesto por Estatus
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={porEstatus} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `$${(v / 1e3).toFixed(0)}k`} />
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
              <Bar dataKey="monto" name="Monto USD" radius={[6, 6, 0, 0]}>
                {porEstatus.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Presupuesto por Prioridad
          </h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={porPrioridad}
                dataKey="monto"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {porPrioridad.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v) => `$${v.toLocaleString()}`} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top proyectos y distribución por rangos */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Top 8 Proyectos por Monto (USD)
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart
              data={topProyectos}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10 }}
                tickFormatter={(v) => `$${(v / 1e3).toFixed(0)}k`}
              />
              <YAxis
                type="category"
                dataKey="name"
                tick={{ fontSize: 10 }}
                width={65}
              />
              <Tooltip
                formatter={(v) => [`$${v.toLocaleString()} USD`, 'Monto']}
                labelFormatter={(id) => {
                  const p = topProyectos.find((x) => x.name === id);
                  return p ? `${id} — ${p.label}` : id;
                }}
              />
              <Bar dataKey="monto" fill="#1E6BB8" radius={[0, 6, 6, 0]} barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Distribución por Rango de Inversión
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rangos} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 10 }}
                label={{ value: 'Proyectos', angle: -90, position: 'insideLeft', fontSize: 10 }}
              />
              <Tooltip
                formatter={(v, name) =>
                  name === 'cantidad'
                    ? [`${v} proyectos`, 'Cantidad']
                    : [`$${Number(v).toLocaleString()}`, 'Monto']
                }
              />
              <Bar dataKey="cantidad" name="cantidad" fill="#00A3E0" radius={[6, 6, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tabla de alertas financieras */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <AlertTriangle size={15} className="text-amber-500" />
            Alertas y partidas pendientes de cuantificar ({alertasFinancieras.length})
          </h3>
          <span className="text-[11px] text-slate-400">
            Proyectos sin monto numérico o con inconsistencias detectadas
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[760px]">
            <thead className="text-slate-500 border-b">
              <tr>
                <th className="text-left py-2 pr-4">ID</th>
                <th className="text-left py-2 pr-4">Área</th>
                <th className="text-left py-2 pr-4">Descripción</th>
                <th className="text-right py-2 pr-4">Monto USD</th>
                <th className="text-left py-2">Detalle / Alertas</th>
              </tr>
            </thead>
            <tbody>
              {alertasFinancieras.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-5 text-center text-slate-400">
                    No hay alertas financieras detectadas
                  </td>
                </tr>
              )}
              {alertasFinancieras.map((d) => (
                <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="py-2 font-mono text-slate-500 pr-4">{d.id}</td>
                  <td className="py-2 pr-4 max-w-[160px] truncate" title={d.area}>{d.area || '—'}</td>
                  <td className="py-2 pr-4 max-w-[240px] truncate">
                    <Link to={`/proyecto/${d.id}`} className="text-aes-blue hover:underline">
                      {d.descripcion || '(sin descripción)'}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 text-right whitespace-nowrap">
                    {d.montoUSD ? `$${d.montoUSD.toLocaleString()}` : <span className="text-amber-600">Pendiente</span>}
                  </td>
                  <td className="py-2 text-amber-700 max-w-[280px] truncate" title={(d.alertas || []).join(' | ')}>
                    {(d.alertas || []).join(' | ') || d.montoTexto || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}