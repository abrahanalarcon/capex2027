import { createContext, useContext, useEffect, useState } from 'react';
import { cargarCapexDesdeExcel } from '../data/excelLoader';

const CapexContext = createContext(null);

export function CapexProvider({ children }) {
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    cargarCapexDesdeExcel()
      .then(setDatos)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return (
    <CapexContext.Provider value={{ datos, loading, error }}>
      {children}
    </CapexContext.Provider>
  );
}

export function useCapex() {
  return useContext(CapexContext);
}