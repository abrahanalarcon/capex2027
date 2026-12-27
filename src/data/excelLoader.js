import * as XLSX from 'xlsx';

const ESTATUS_MAP = {
  'idea': 'Idea',
  'cotizado': 'Cotizado',
  'en ejecución': 'En ejecución',
  'en ejecucion': 'En ejecución',
};

function normEstatus(v) {
  if (!v) return 'Sin estatus';
  const s = String(v).trim().toLowerCase();
  return ESTATUS_MAP[s] || String(v).trim();
}

function toNumber(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'number') return v;
  const s = String(v).replace(/[^\d.,-]/g, '').replace(/,/g, '');
  const n = parseFloat(s);
  return isNaN(n) ? null : n;
}

function detectarAlertas(r) {
  const alertas = [];
  if (r.montoUSD == null && r.montoTexto) alertas.push(`Monto no numérico: "${r.montoTexto}"`);
  if (r.montoUSD == null && !r.montoTexto) alertas.push('Monto pendiente de levantamiento');
  if (r.montoUSD === 122355) alertas.push('Inconsistencia: monto 122,355 vs observación 1,232,000');
  if (!r.descripcion) alertas.push('Sin descripción ejecutiva');
  if (!r.area) alertas.push('Sin área / activo');
  return alertas;
}

export async function cargarCapexDesdeExcel(url = '/data/Propuesta capex 2027.xlsx') {
  const res = await fetch('/data/Propuesta%20capex%202027.xlsx');
  if (!res.ok) throw new Error(`No se pudo cargar el Excel: ${res.status}`);
  const buffer = await res.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const ws = wb.Sheets['Eléctrica'];
  if (!ws) throw new Error('No existe la hoja "Eléctrica" en el Excel');
  const raw = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

  const registros = [];
  for (let i = 3; i < raw.length; i++) {
    const r = raw[i];
    if (!r[0]) continue;

    const rec = {
      no: r[0],
      estatus: normEstatus(r[1]),
      area: String(r[2] || '').trim(),
      descripcion: String(r[3] || '').trim(),
      alcance: String(r[4] || '').trim(),
      prioridad: String(r[5] || '').trim(),
      responsable: String(r[6] || '').trim(),
      montoUSD: toNumber(r[7]),
      montoTexto: String(r[8] || '').trim(),
      duracion: String(r[9] || '').trim(),
      tiempoTotal: String(r[10] || '').trim(),
      proveedor: String(r[11] || '').trim(),
      observaciones: String(r[12] || '').trim(),
      proximoPaso: String(r[13] || '').trim(),
      dependencias: String(r[14] || '').trim(),
      infoPendiente: String(r[15] || '').trim(),
    };
    rec.id = `ELEC-${String(rec.no).padStart(2, '0')}`;
    rec.alertas = detectarAlertas(rec);
    registros.push(rec);
  }
  return registros;
}