import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const FORM_VACIO = {
  estatus: 'Idea',
  area: '',
  descripcion: '',
  alcance: '',
  prioridad: 'Media',
  responsable: 'AES',
  montoUSD: '',
  montoTexto: '',
  duracion: '',
  tiempoTotal: '',
  proveedor: '',
  observaciones: '',
  proximoPaso: '',
  dependencias: '',
  infoPendiente: '',
};

export default function ModalRegistro({ open, onClose, onSave, registro }) {
  const [form, setForm] = useState(FORM_VACIO);

  useEffect(() => {
    if (registro) {
      setForm({
        ...FORM_VACIO,
        ...registro,
        montoUSD: registro.montoUSD ?? '',
      });
    } else {
      setForm(FORM_VACIO);
    }
  }, [registro, open]);

  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const montoNum =
      form.montoUSD === '' || form.montoUSD == null
        ? null
        : Number(String(form.montoUSD).replace(/[^\d.-]/g, ''));

    onSave({
      ...form,
      montoUSD: isNaN(montoNum) ? null : montoNum,
      no: registro?.no,
      id: registro?.id,
    });
  };

  const inputCls =
    'w-full text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-aes-blue/30';
  const labelCls = 'text-[10px] uppercase tracking-wide text-slate-400 font-semibold';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-sm font-bold text-slate-800">
            {registro ? `Editar registro ${registro.id}` : 'Agregar nuevo proyecto CAPEX'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Estatus</label>
              <select className={inputCls} value={form.estatus} onChange={(e) => set('estatus', e.target.value)}>
                {['Idea', 'Cotizado', 'En ejecución', 'Crítica'].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Prioridad</label>
              <select className={inputCls} value={form.prioridad} onChange={(e) => set('prioridad', e.target.value)}>
                {['Alta', 'Media–Alta', 'Media', 'Baja'].map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Responsable</label>
              <input className={inputCls} value={form.responsable} onChange={(e) => set('responsable', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Área / Activo</label>
              <input className={inputCls} value={form.area} onChange={(e) => set('area', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Proveedor identificado</label>
              <input className={inputCls} value={form.proveedor} onChange={(e) => set('proveedor', e.target.value)} />
            </div>
          </div>

          <div>
            <label className={labelCls}>Descripción ejecutiva del CAPEX</label>
            <input className={inputCls} value={form.descripcion} onChange={(e) => set('descripcion', e.target.value)} />
          </div>

          <div>
            <label className={labelCls}>Alcance técnico preliminar / entregables</label>
            <textarea rows={3} className={inputCls} value={form.alcance} onChange={(e) => set('alcance', e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Monto estimado (USD)</label>
              <input
                type="number"
                className={inputCls}
                value={form.montoUSD}
                onChange={(e) => set('montoUSD', e.target.value)}
                placeholder="Ej: 25000"
              />
            </div>
            <div className="col-span-2">
              <label className={labelCls}>Base del monto / alternativa</label>
              <input className={inputCls} value={form.montoTexto} onChange={(e) => set('montoTexto', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Duración estimada de ejecución</label>
              <input className={inputCls} value={form.duracion} onChange={(e) => set('duracion', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Tiempo total de implementación</label>
              <input className={inputCls} value={form.tiempoTotal} onChange={(e) => set('tiempoTotal', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Próximo paso recomendado</label>
              <textarea rows={2} className={inputCls} value={form.proximoPaso} onChange={(e) => set('proximoPaso', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Dependencias / riesgos</label>
              <textarea rows={2} className={inputCls} value={form.dependencias} onChange={(e) => set('dependencias', e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Observaciones</label>
              <textarea rows={2} className={inputCls} value={form.observaciones} onChange={(e) => set('observaciones', e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Información pendiente para cerrar CAPEX</label>
              <textarea rows={2} className={inputCls} value={form.infoPendiente} onChange={(e) => set('infoPendiente', e.target.value)} />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs border border-slate-200 rounded-lg hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs bg-aes-blue text-white rounded-lg hover:opacity-90 font-medium"
            >
              {registro ? 'Guardar cambios' : 'Agregar proyecto'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}