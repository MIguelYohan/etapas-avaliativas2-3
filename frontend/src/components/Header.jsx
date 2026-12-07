import { Stethoscope, Users, ClipboardList } from 'lucide-react';

const TABS = [
  { id: 'medicos', label: 'Médicos', icon: Stethoscope },
  { id: 'pacientes', label: 'Pacientes', icon: Users },
  { id: 'consultas', label: 'Consultas', icon: ClipboardList },
];

export default function Header({ activeTab, onTabChange, counts, apiOnline }) {
  return (
    <header className="app-header">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          <Stethoscope size={16} strokeWidth={2} />
        </span>
        <span>Prontuário Clínico PC3</span>
      </div>

      <nav className="header-tabs" aria-label="Entidades principais">
        {TABS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              className={`tab-btn${isActive ? ' active' : ''}`}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onTabChange(id)}
            >
              <Icon size={16} strokeWidth={1.85} aria-hidden="true" />
              <span>{label}</span>
              <span className="tab-count">{counts[id]}</span>
            </button>
          );
        })}
      </nav>

      <div className="api-status" title="Estado da API Express em localhost:3030">
        <span
          className={`status-dot${apiOnline ? '' : ' offline'}`}
          aria-hidden="true"
        />
        <span className="mono">{apiOnline ? 'API CONECTADA' : 'API OFFLINE'}</span>
      </div>
    </header>
  );
}
