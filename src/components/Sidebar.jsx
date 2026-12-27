
import {
  LayoutDashboard,
  FolderKanban,
  BarChart3,
  FileText,
  FolderOpen
} from 'lucide-react';

import { NavLink } from 'react-router-dom';

import aesLogo from '../assets/aes-logo.jfif';
import moisesPhoto from '../assets/MoisesAlarcon.jpeg';
import pabloPhoto from '../assets/PabloReyes.jfif';

const items = [
  { to: '/', label: 'Dashboard Eléctrico', icon: LayoutDashboard },
  { to: '/proyectos', label: 'Proyectos CAPEX', icon: FolderKanban },
  { to: '/financiero', label: 'Análisis Financiero', icon: BarChart3 },
  { to: '/reportes', label: 'Reportes Eléctricos', icon: FileText },
  { to: '/docs', label: 'Documentación Técnica', icon: FolderOpen },
];

const users = [
  {
    name: 'Moises Alarcon',
    role: 'Electrical & Automation Engineer',
    photo: moisesPhoto,
  },
  {
    name: 'Pablo Reyes',
    role: 'LNG Terminal Electric Team Leader',
    photo: pabloPhoto,
  },
];

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 w-64 h-screen bg-aes-navy text-white flex flex-col z-50">

      {/* ENCABEZADO Y LOGO */}
      <div className="p-4 border-b border-white/10">

        <div className="w-full bg-white rounded-xl p-3 mb-4 flex justify-center items-center">
          <img
            src={aesLogo}
            alt="AES Dominicana"
            className="w-full h-16 object-contain"
          />
        </div>

        <div className="text-sm font-bold tracking-wide">
          AES Dominicana
        </div>

        <div className="text-xs text-white/60 mt-1">
          Terminal LNG Andrés
        </div>

        <div className="mt-3 text-[10px] uppercase tracking-widest text-white/40">
          Departamento de Eléctrica
        </div>

      </div>

      {/* NAVEGACIÓN */}
      <nav className="flex-1 p-3 space-y-1">

        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition-all duration-200 ${
                isActive
                  ? 'bg-aes-blue text-white font-semibold shadow-md'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

      </nav>

      {/* PERFILES DEL EQUIPO */}
      <div className="p-4 border-t border-white/10">

        <div className="text-[10px] uppercase tracking-widest text-white/40 mb-4">
          Equipo Eléctrico
        </div>

        <div className="space-y-4">

          {users.map((user) => (
            <div key={user.name} className="flex items-center gap-3">

              <img
                src={user.photo}
                alt={user.name}
                className="w-11 h-11 rounded-full object-cover border-2 border-aes-cyan/50 shadow-md"
              />

              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">
                  {user.name}
                </div>

                <div className="text-[10px] text-white/50 leading-tight mt-1">
                  {user.role}
                </div>
              </div>

            </div>
          ))}

        </div>

      </div>

    </aside>
  );
}
