import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import {
  Search, Download, AlertTriangle, FolderKanban,
  DollarSign, PlayCircle, ArrowUpDown, X,
  Plus, Pencil, Trash2,
} from 'lucide-react';
import { useCapex } from '../context/CapexContext';
import KpiCard from '../components/KpiCard';
import ModalRegistro from '../components/ModalRegistro';

const ESTATUS_BADGE = {
  'En ejecución': 'bg-green-100 text-green-700',
  'Cotizado': 'bg-blue-100 text-blue-700',
  'Idea': 'bg-amber-100 text-amber-700',
  'Crítica': 'bg-red-100 text-red-700',
};

const PRIORIDAD_BADGE = {
  'Alta': 'bg-red-100 text-red-700',
  'Media–Alta': 'bg-orange-100 text-orange-700',
  'Media-Alta': 'bg-orange-100 text-orange-700',
  'Media': 'bg-slate-100 text-slate-600',
  'Baja': 'bg-slate-100 text-slate-500',
};

export default function ProyectosCapex() {
  const navigate = useNavigate();
  const {
    datos, loading, error,
    agregarRegistro, editarRegistro, eliminarRegistro,
  } = useCapex();

  const [q, setQ] = useState('');
  const [estatus, setEstatus] = useState('Todos');
  const [prioridad, setPrioridad] = useState('Todas');
  const [soloAlertas, setSoloAlertas] = useState(false);
  const [sortKey, setSortKey] = useState('no');
  const [sortDir, setSortDir] = useState('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState(null);

  // --- Hooks de datos (antes de cualquier return) ---
  const estatusList = useMemo(
    () => ['Todos', ...new Set((datos || []).map((d) => d.estatus).filter(Boolean))],
    [datos]
  );
  const prioridadList = useMemo(
    () => ['Todas', ...new Set((datos || []).map((d) => d.prioridad).filter(Boolean))],
    [datos]
  );

  const filtrados = useMemo(() => {
    const base = (datos || []).filter((d) => {
      const okEstado = estatus === 'Todos' || d.estatus === estatus;
      const okPrior = prioridad === 'Todas' || d.prioridad === prioridad;
      const okAlert = !soloAlertas || (d.alertas && d.alertas.length > 0);
      const okQ =
        !q ||
        [d.id, d.descripcion, d.area, d.proveedor, d.responsable, d.observaciones]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase());
      return okEstado && okPrior && okAlert && okQ;
    });

    return [...base].sort((a, b) => {
      let va = a[sortKey];
      let vb = b[sortKey];
      if (sortKey === 'montoUSD') {
        va = va ?? -1;
        vb = vb ?? -1;
      }
      if (typeof va === 'string') va = va.toLowerCase();
      if (typeof vb === 'string') vb = vb.toLowerCase();
      if (va < vb) return sortDir === 'asc' ? -1 : 1;
      if (va > vb) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
  }, [datos, q, estatus, prioridad, soloAlertas, sortKey, sortDir]);

  // --- Returns condicionales después de todos los hooks ---
  if (loading) return <div className="p-6">Cargando Excel...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  const total = datos.length;
  const montoTotal = datos.reduce((s, d) => s + (d.montoUSD || 0), 0);
  const enEjecucion = datos.filter((d) => d.estatus === 'En ejecución').length;
  const conAlertas = datos.filter((d) => (d.alertas || []).length > 0).length;

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const limpiarFiltros = () => {
    setQ('');
    setEstatus('Todos');
    setPrioridad('Todas');
    setSoloAlertas(false);
  };

  const exportarExcel = () => {
    const filas = filtrados.map((d) => ({
      ID: d.id,
      No: d.no,
      Estatus: d.estatus,
      'Área / Activo': d.area,
      'Descripción ejecutiva': d.descripcion,
      'Alcance técnico': d.alcance,
      Prioridad: d.prioridad,
      Responsable: d.responsable,
      'Monto (USD)': d.montoUSD,
      'Base del monto': d.montoTexto,
      'Duración estimada': d.duracion,
      'Tiempo total': d.tiempoTotal,
      Proveedor: d.proveedor,
      Observaciones: d.observaciones,
      'Próximo paso': d.proximoPaso,
      'Dependencias / riesgos': d.dependencias,
      'Información pendiente': d.infoPendiente,
      Alertas: (d.alertas || []).join(' | '),
    }));
    const ws = XLSX.utils.json_to_sheet(filas);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'CAPEX Eléctrica');
    XLSX.writeFile(wb, `CAPEX_Electrica_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const abrirAgregar = () => {
    setEditando(null);
    setModalOpen(true);
  };

  const abrirEditar = (d) => {
    setEditando(d);
    setModalOpen(true);
  };

  const cerrarModal = () => {
    setModalOpen(false);
    setEditando(null);
  };

  const handleSave = (formData) => {
    if (editando) {
      editarRegistro(editando.id, formData);
    } else {
      agregarRegistro(formData);
    }
    cerrarModal();
  };

  const handleEliminar = (d) => {
    if (window.confirm(`¿Eliminar el proyecto ${d.id}? Esta acción no se puede deshacer.`)) {
      eliminarRegistro(d.id);
    }
  };

  return (
    <div className="p-6 space-y-5 bg-slate-50 min-h-screen">
      {/* Header */}
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            Proyectos CAPEX — Departamento de Eléctrica
          </h1>
          <p className="text-xs text-slate-500">
            Listado completo, filtros y seguimiento de registros
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={abrirAgregar}
            className="px-3 py-2 text-xs bg-aes-blue text-white rounded-lg hover:opacity-90 flex items-center gap-1.5 font-medium"
          >
            <Plus size={14} /> Agregar proyecto
          </button>
          <button
            onClick={exportarExcel}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2"
          >
            <Download size={14} /> Exportar Excel ({filtrados.length})
          </button>
        </div>
      </header>

      {/* KPIs */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          icon={FolderKanban}
          label="Total de Registros"
          value={total}
          sub="Hoja Eléctrica"
          accent="blue"
        />
        <KpiCard
          icon={DollarSign}
          label="Monto Total Presupuestado"
          value={`$${(montoTotal / 1e6).toFixed(2)}M USD`}
          sub={`${datos.filter((d) => d.montoUSD).length} con monto numérico`}
          accent="cyan"
        />
        <KpiCard
          icon={PlayCircle}
          label="En Ejecución"
          value={enEjecucion}
          sub="Con orden de compra / pago"
          accent="green"
        />
        <KpiCard
          icon={AlertTriangle}
          label="Con Alertas de Datos"
          value={conAlertas}
          sub="Montos pendientes o inconsistencias"
          accent="amber"
        />
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <label className="text-[10px] uppercase text-slate-400">Buscar</label>
            <Search size={14} className="absolute left-3 top-8 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ID, descripción, área, proveedor..."
              className="w-full pl-8 pr-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase text-slate-400">Estatus</label>
            <select
              value={estatus}
              onChange={(e) => setEstatus(e.target.value)}
              className="block mt-1 text-sm border border-slate-200 rounded-lg px-2 py-2 bg-white"
            >
              {estatusList.map((e) => (
                <option key={e}>{e}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] uppercase text-slate-400">Prioridad</label>
            <select
              value={prioridad}
              onChange={(e) => setPrioridad(e.target.value)}
              className="block mt-1 text-sm border border-slate-200 rounded-lg px-2 py-2 bg-white"
            >
              {prioridadList.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 pb-2">
            <input
              type="checkbox"
              checked={soloAlertas}
              onChange={(e) => setSoloAlertas(e.target.checked)}
            />
            Solo con alertas
          </label>

          <button
            onClick={limpiarFiltros}
            className="px-3 py-2 text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
          >
            <X size={14} /> Limpiar
          </button>
        </div>
      </div>

      {/* Panel de alertas */}
      {soloAlertas && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-800 text-sm font-semibold mb-2">
            <AlertTriangle size={16} /> Alertas de calidad de datos
          </div>
          <ul className="text-xs text-amber-800 space-y-1">
            {filtrados.slice(0, 8).map((d) => (
              <li key={d.id}>
                <span className="font-mono">{d.id}</span>: {(d.alertas || []).join(' | ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm overflow-x-auto">
        <table className="w-full text-xs min-w-[1050px]">
          <thead className="text-slate-500 border-b">
            <tr>
              <Th onClick={() => toggleSort('id')} active={sortKey === 'id'} dir={sortDir}>ID</Th>
              <Th onClick={() => toggleSort('estatus')} active={sortKey === 'estatus'} dir={sortDir}>Estatus</Th>
              <Th onClick={() => toggleSort('area')} active={sortKey === 'area'} dir={sortDir}>Área / Activo</Th>
              <Th onClick={() => toggleSort('descripcion')} active={sortKey === 'descripcion'} dir={sortDir}>Descripción</Th>
              <Th onClick={() => toggleSort('prioridad')} active={sortKey === 'prioridad'} dir={sortDir}>Prioridad</Th>
              <Th onClick={() => toggleSort('montoUSD')} active={sortKey === 'montoUSD'} dir={sortDir} className="text-right">Monto (USD)</Th>
              <Th onClick={() => toggleSort('proveedor')} active={sortKey === 'proveedor'} dir={sortDir}>Proveedor</Th>
              <Th className="text-center">Alertas</Th>
              <Th className="text-center py-2 pl-2">Acciones</Th>
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={9} className="py-6 text-center text-slate-400">
                  Sin resultados con los filtros actuales
                </td>
              </tr>
            )}
            {filtrados.map((d) => (
              <tr key={d.id} className="border-b border-slate-100 hover:bg-slate-50">
                <td className="py-2 font-mono text-slate-500 whitespace-nowrap">{d.id}</td>
                <td>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] whitespace-nowrap ${ESTATUS_BADGE[d.estatus] || 'bg-slate-100 text-slate-600'}`}>
                    {d.estatus}
                  </span>
                </td>
                <td className="max-w-[160px] truncate" title={d.area}>{d.area || '—'}</td>
                <td className="max-w-[260px] truncate">
                  <Link to={`/proyecto/${d.id}`} className="text-aes-blue hover:underline">
                    {d.descripcion || '(sin descripción)'}
                  </Link>
                </td>
                <td>
                  <span className={`px-2 py-0.5 rounded text-[10px] whitespace-nowrap ${PRIORIDAD_BADGE[d.prioridad] || 'bg-slate-100 text-slate-500'}`}>
                    {d.prioridad || '—'}
                  </span>
                </td>
                <td className="text-right whitespace-nowrap">
                  {d.montoUSD
                    ? `$${d.montoUSD.toLocaleString()}`
                    : <span className="text-slate-400 italic text-[10px]">{d.montoTexto || '—'}</span>}
                </td>
                <td className="max-w-[140px] truncate" title={d.proveedor}>{d.proveedor || '—'}</td>
                <td className="text-center">
                  {(d.alertas || []).length > 0 ? (
                    <span title={(d.alertas || []).join(' | ')} className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-amber-100 text-amber-700">
                      <AlertTriangle size={11} />
                    </span>
                  ) : (
                    <span className="text-slate-300">—</span>
                  )}
                </td>
                <td className="text-center whitespace-nowrap">
                  <button
                    onClick={() => abrirEditar(d)}
                    className="p-1.5 text-slate-400 hover:text-aes-blue"
                    title="Editar"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => handleEliminar(d)}
                    className="p-1.5 text-slate-400 hover:text-red-600"
                    title="Eliminar"
                  >
                    <Trash2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Agregar / Editar */}
      <ModalRegistro
        open={modalOpen}
        onClose={cerrarModal}
        onSave={handleSave}
        registro={editando}
      />
    </div>
  );
}

function Th({ children, onClick, active, dir, className = '' }) {
  return (
    <th className={`text-left py-2 ${className}`}>
      {onClick ? (
        <button
          onClick={onClick}
          className={`inline-flex items-center gap-1 hover:text-slate-800 ${active ? 'text-aes-blue font-semibold' : ''}`}
        >
          {children}
          <ArrowUpDown size={10} />
          {active && <span className="text-[8px]">{dir === 'asc' ? '▲' : '▼'}</span>}
        </button>
      ) : (
        children
      )}
    </th>
  );
}