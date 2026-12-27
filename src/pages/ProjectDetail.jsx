import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Download, Trash2, AlertTriangle } from 'lucide-react';
import { useCapex } from '../context/CapexContext';
import ModalRegistro from '../components/ModalRegistro';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { datos, loading, error, editarRegistro, eliminarRegistro } = useCapex();
  const [modalOpen, setModalOpen] = useState(false);

  if (loading) return <div className="p-6">Cargando Excel...</div>;
  if (error) return <div className="p-6 text-red-600">Error: {error.message}</div>;

  const d = datos.find((x) => x.id === id);
  if (!d) {
    return (
      <div className="p-6 space-y-3">
        <div>Proyecto no encontrado: <span className="font-mono">{id}</span></div>
        <Link to="/" className="text-aes-blue hover:underline text-sm">← Volver al listado</Link>
      </div>
    );
  }

  const handleGuardar = (cambios) => {
    editarRegistro(d.id, cambios);
    setModalOpen(false);
  };

  const handleEliminar = () => {
    if (window.confirm(`¿Eliminar el proyecto ${d.id}? Esta acción no se puede deshacer.`)) {
      eliminarRegistro(d.id);
      navigate('/proyectos');
    }
  };

  return (
    <div className="p-6 space-y-4 bg-slate-50 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/proyectos" className="text-slate-500 hover:text-aes-blue">
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="text-xs text-slate-500">
              Proyectos CAPEX › Detalle de Registro › {d.id}
            </div>
            <h1 className="text-lg font-bold text-slate-800">
              {d.id}: {d.descripcion || '(sin descripción)'}
            </h1>
            <div className="flex gap-2 mt-1 text-xs">
              <span className="px-2 py-0.5 rounded bg-slate-100">{d.estatus}</span>
              {d.area && <span className="px-2 py-0.5 rounded bg-slate-100">{d.area}</span>}
              {d.prioridad && (
                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-700">
                  Prioridad: {d.prioridad}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-2 text-xs">
          <Link to="/proyectos" className="px-3 py-1.5 border rounded-lg flex items-center gap-1 bg-white hover:bg-slate-50">
            <ArrowLeft size={12} /> Volver al Listado
          </Link>
          <button
            onClick={() => setModalOpen(true)}
            className="px-3 py-1.5 border rounded-lg flex items-center gap-1 bg-white hover:bg-slate-50"
          >
            <Pencil size={12} /> Editar Registro
          </button>
          <button
            onClick={handleEliminar}
            className="px-3 py-1.5 border border-red-200 text-red-600 rounded-lg flex items-center gap-1 bg-white hover:bg-red-50"
          >
            <Trash2 size={12} /> Eliminar
          </button>
        </div>
      </div>

      {d.alertas?.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
          <AlertTriangle size={16} className="text-amber-600 mt-0.5" />
          <div className="text-xs text-amber-800">
            <div className="font-semibold">Alertas de calidad de datos</div>
            <ul className="list-disc ml-4">
              {d.alertas.map((a, i) => <li key={i}>{a}</li>)}
            </ul>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-slate-500">Monto estimado</div>
          <div className="text-2xl font-bold text-aes-blue">
            {d.montoUSD ? `$${d.montoUSD.toLocaleString()} USD` : '—'}
          </div>
          {d.montoTexto && <div className="text-[11px] text-slate-400 mt-1">{d.montoTexto}</div>}
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-slate-500">Duración estimada</div>
          <div className="text-sm font-semibold mt-1">{d.duracion || '—'}</div>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-slate-500">Tiempo total</div>
          <div className="text-sm font-semibold mt-1">{d.tiempoTotal || '—'}</div>
        </div>
        <div className="bg-white rounded-xl border p-4">
          <div className="text-xs text-slate-500">Proveedor identificado</div>
          <div className="text-sm font-semibold mt-1">{d.proveedor || '—'}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Información del Registro y Alcance Técnico
          </h3>
          <Field label="Descripción ejecutiva" value={d.descripcion} />
          <Field label="Alcance técnico preliminar" value={d.alcance} />
          <Field label="Responsable / beneficiario" value={d.responsable} />
          <Field label="Base del monto" value={d.montoTexto} />
          <Field label="Observaciones" value={d.observaciones} />
        </div>
        <div className="bg-white rounded-xl border p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-700">
            Próximos Pasos, Dependencias y Pendientes
          </h3>
          <Field label="Próximo paso recomendado" value={d.proximoPaso} />
          <Field label="Dependencias / riesgos" value={d.dependencias} />
          <Field label="Información pendiente" value={d.infoPendiente} />
        </div>
      </div>

      <ModalRegistro
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleGuardar}
        registro={d}
      />
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
      <div className="text-xs text-slate-700 mt-0.5">
        {value || <span className="text-slate-300">No registrado</span>}
      </div>
    </div>
  );
}