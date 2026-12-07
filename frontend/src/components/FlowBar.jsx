import { ArrowRight, CheckCircle2 } from 'lucide-react';

export default function FlowBar({
  activeTab,
  selectedMedico,
  selectedPaciente,
  lastCreatedConsulta,
  counts,
}) {
  const step1Active = activeTab === 'medicos' || Boolean(selectedMedico);
  const step2Success = Boolean(lastCreatedConsulta);
  const step3Active = activeTab === 'pacientes' || Boolean(selectedPaciente);

  return (
    <div className="flow-bar" role="region" aria-label="Fluxo de atendimento">
      <div className="flow-steps">
        <span className={`flow-pill${step1Active ? ' active' : ''}`}>
          1. Médico
          {selectedMedico ? `: ${selectedMedico.nome}` : ' (selecionar ou cadastrar)'}
        </span>

        <span className="flow-arrow" aria-hidden="true">
          <ArrowRight size={15} strokeWidth={1.85} />
        </span>

        <span className={`flow-pill${step2Success ? ' success' : step1Active ? ' active' : ''}`}>
          {step2Success && <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />}
          2. Gera Consulta
          {lastCreatedConsulta ? ` (${lastCreatedConsulta.pacienteNome})` : ''}
        </span>

        <span className="flow-arrow" aria-hidden="true">
          <ArrowRight size={15} strokeWidth={1.85} />
        </span>

        <span className={`flow-pill${step3Active ? ' active' : step2Success ? ' success' : ''}`}>
          3. Paciente Recebe
          {selectedPaciente ? `: ${selectedPaciente.nome}` : ' no prontuário'}
        </span>
      </div>

      <div className="flow-summary mono">
        {counts.medicos} Médicos · {counts.pacientes} Pacientes · {counts.consultas} Consultas
      </div>
    </div>
  );
}
