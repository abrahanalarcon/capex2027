import { LayoutDashboard, FolderKanban, BarChart3, FileText, FolderOpen } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import aesLogo from '../assets/aes-logo.jfif';

const items = [
  { to: '/', label: 'Dashboard Eléctrico', icon: LayoutDashboard },
  { to: '/proyectos', label: 'Proyectos CAPEX', icon: FolderKanban },
  { to: '/financiero', label: 'Análisis Financiero', icon: BarChart3 },
  { to: '/reportes', label: 'Reportes Eléctricos', icon: FileText },
  { to: '/docs', label: 'Documentación Técnica', icon: FolderOpen },
];

export default function Sidebar() {
  return (
    <aside className="fixed top-0 left-0 w-64 h-screen bg-aes-navy text-white flex flex-col z-50">
      <div className="p-5 border-b border-white/10">
        <div className="bg-white rounded-lg px-3 py-2 mb-3 inline-block">
          <img
            src={aesLogo}
            alt="AES Dominicana"
            className="h-10 w-auto object-contain"
          />
        </div>
        <div className="text-sm font-semibold">AES Dominicana</div>
        <div className="text-xs text-white/60">Terminal LNG Andrés</div>
        <div className="mt-2 text-[10px] uppercase tracking-wider text-white/40">
          Departamento de Eléctrica
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                isActive
                  ? 'bg-aes-blue text-white font-medium'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10 space-y-3">
        {[
          { n: 'Moise Alarcon', r: 'Electrical & Automation Engineer' },
          { n: 'Pablo Reyes', r: 'LNG Terminal Electric Team Leader' },
        ].map((u) => (
          <div key={u.n} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-aes-cyan/30 flex items-center justify-center text-xs font-bold">
              {u.n.split(' ').map((x) => x[0]).join('')}
            </div>
            <div>
              <div className="text-xs font-medium">{u.n}</div>
              <div className="text-[10px] text-white/50">{u.r}</div>
            </div>
          </div>
        ))}
      </div>
    </aside>
  );
}