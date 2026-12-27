import { createContext, useContext, useEffect, useState } from 'react';
import { cargarCapexDesdeExcel } from '../data/excelLoader';

const CapexContext = createContext(null);
const STORAGE_KEY = 'capex_electrica_datos_v1';

export function CapexProvider({ children }) {
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. Intentar cargar cambios guardados en localStorage
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) {
      try {
        setDatos(JSON.parse(guardado));
        setLoading(false);
        return;
      } catch (e) {
        console.warn('Error leyendo localStorage, recargando Excel');
      }
    }

    // 2. Si no hay guardado, cargar desde el Excel
    cargarCapexDesdeExcel()
      .then((data) => {
        setDatos(data);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  const guardarEnStorage = (nuevosDatos) => {
    setDatos(nuevosDatos);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nuevosDatos));
  };

  const agregarRegistro = (nuevo) => {
    // Generar siguiente número e ID
    const maxNo = datos.reduce((max, d) => Math.max(max, Number(d.no) || 0), 0);
    const siguienteNo = maxNo + 1;
    const id = `ELEC-${String(siguienteNo).padStart(2, '0')}`;
    const registro = {
      ...nuevo,
      no: siguienteNo,
      id,
      alertas: detectarAlertasLocal(nuevo),
    };
    guardarEnStorage([...datos, registro]);
    return registro;
  };

  const editarRegistro = (id, cambios) => {
    const actualizados = datos.map((d) => {
      if (d.id !== id) return d;
      const fusionado = { ...d, ...cambios };
      return { ...fusionado, alertas: detectarAlertasLocal(fusionado) };
    });
    guardarEnStorage(actualizados);
  };

  const eliminarRegistro = (id) => {
    const filtrados = datos.filter((d) => d.id !== id);
    guardarEnStorage(filtrados);
  };

  const resetearDatos = async () => {
    localStorage.removeItem(STORAGE_KEY);
    setLoading(true);
    try {
      const data = await cargarCapexDesdeExcel();
      setDatos(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <CapexContext.Provider
      value={{
        datos,
        loading,
        error,
        agregarRegistro,
        editarRegistro,
        eliminarRegistro,
        resetearDatos,
      }}
    >
      {children}
    </CapexContext.Provider>
  );
}

export function useCapex() {
  return useContext(CapexContext);
}

// Función auxiliar para recalcular alertas al editar/agregar
function detectarAlertasLocal(r) {
  const alertas = [];
  if (r.montoUSD == null && r.montoTexto) alertas.push(`Monto no numérico: "${r.montoTexto}"`);
  if (r.montoUSD == null && !r.montoTexto) alertas.push('Monto pendiente de levantamiento');
  if (r.montoUSD === 122355) alertas.push('Inconsistencia: monto 122,355 vs observación 1,232,000');
  if (!r.descripcion) alertas.push('Sin descripción ejecutiva');
  if (!r.area) alertas.push('Sin área / activo');
  return alertas;
}