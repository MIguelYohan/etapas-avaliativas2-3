import { useCallback, useEffect, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { api } from './api/client.js';
import Header from './components/Header.jsx';
import FlowBar from './components/FlowBar.jsx';
import MedicosView from './components/MedicosView.jsx';
import PacientesView from './components/PacientesView.jsx';
import ConsultasView from './components/ConsultasView.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('medicos');
  const [medicos, setMedicos] = useState([]);
  const [pacientes, setPacientes] = useState([]);
  const [consultas, setConsultas] = useState([]);
  const [selectedMedicoId, setSelectedMedicoId] = useState(null);
  const [selectedPacienteId, setSelectedPacienteId] = useState(null);
  const [lastCreatedConsulta, setLastCreatedConsulta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [globalError, setGlobalError] = useState('');

  const loadAll = useCallback(async () => {
    try {
      const [medList, pacList, conList] = await Promise.all([
        api.listMedicos(),
        api.listPacientes(),
        api.listConsultas(),
      ]);
      setMedicos(medList);
      setPacientes(pacList);
      setConsultas(conList);
      setApiOnline(true);
      setGlobalError('');

      setSelectedMedicoId((prev) =>
        prev && medList.some((m) => m._id === prev)
          ? prev
          : medList[0]?._id || null
      );
      setSelectedPacienteId((prev) =>
        prev && pacList.some((p) => p._id === prev)
          ? prev
          : pacList[0]?._id || null
      );
    } catch (err) {
      setApiOnline(false);
      setGlobalError(
        `Não foi possível conectar à API em localhost:3030 (${err.message}). Verifique se o servidor Express e o MongoDB estão em execução.`
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const selectedMedico = medicos.find((m) => m._id === selectedMedicoId) || null;
  const selectedPaciente = pacientes.find((p) => p._id === selectedPacienteId) || null;

  const counts = {
    medicos: medicos.length,
    pacientes: pacientes.length,
    consultas: consultas.length,
  };

  return (
    <div className="app-shell">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={counts}
        apiOnline={apiOnline}
      />

      <FlowBar
        activeTab={activeTab}
        selectedMedico={selectedMedico}
        selectedPaciente={selectedPaciente}
        lastCreatedConsulta={lastCreatedConsulta}
        counts={counts}
      />

      <main className="workspace">
        {globalError && (
          <div className="alert alert-error" role="alert" style={{ marginBottom: '20px' }}>
            <AlertCircle size={16} aria-hidden="true" />
            <span>{globalError}</span>
          </div>
        )}

        {activeTab === 'medicos' && (
          <MedicosView
            medicos={medicos}
            pacientes={pacientes}
            consultas={consultas}
            selectedId={selectedMedicoId}
            onSelect={setSelectedMedicoId}
            onRefresh={loadAll}
            onConsultaCreated={(info) => setLastCreatedConsulta(info)}
            loading={loading}
          />
        )}

        {activeTab === 'pacientes' && (
          <PacientesView
            pacientes={pacientes}
            consultas={consultas}
            selectedId={selectedPacienteId}
            onSelect={setSelectedPacienteId}
            onRefresh={loadAll}
            loading={loading}
          />
        )}

        {activeTab === 'consultas' && (
          <ConsultasView
            consultas={consultas}
            loading={loading}
            lastCreatedId={consultas[consultas.length - 1]?._id}
          />
        )}
      </main>
    </div>
  );
}
