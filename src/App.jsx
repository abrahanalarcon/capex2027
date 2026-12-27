import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { CapexProvider } from './context/CapexContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ProjectDetail from './pages/ProjectDetail';
import ProyectosCapex from './pages/ProyectosCapex';
import AnalisisFinanciero from './pages/AnalisisFinanciero';

export default function App() {
  return (
    <BrowserRouter>
      <CapexProvider>
        <div className="min-h-screen">
         <Sidebar />
          <main className="ml-64 min-h-screen">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/proyectos" element={<ProyectosCapex />} />
              <Route path="/financiero" element={<AnalisisFinanciero />} />
              <Route path="/proyecto/:id" element={<ProjectDetail />} />
              {/* Placeholders para que los otros botones del sidebar no queden en blanco */}
              <Route path="/reportes" element={<ProyectosCapex />} />
              <Route path="/docs" element={<ProyectosCapex />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </CapexProvider>
    </BrowserRouter>
  );
}