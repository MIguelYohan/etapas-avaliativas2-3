import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Pencil,
  Plus,
  Search,
  Send,
  Stethoscope,
  Trash2,
} from 'lucide-react';
import {
  api,
  formatCpf,
  formatDate,
  toDateTimeLocalValue,
} from '../api/client.js';

export default function MedicosView({
  medicos,
  pacientes,
  consultas,
  selectedId,
  onSelect,
  onRefresh,
  onConsultaCreated,
  loading,
}) {
  const [search, setSearch] = useState('');
  const [formMode, setFormMode] = useState(null); // null | 'create' | 'edit'
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Doctor form state
  const [nome, setNome] = useState('');
  const [especialidade, setEspecialidade] = useState('');
  const [crm, setCrm] = useState('');
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [doctorError, setDoctorError] = useState('');

  // Generate consultation state
  const [pacienteId, setPacienteId] = useState('');
  const [dataConsulta, setDataConsulta] = useState(() => toDateTimeLocalValue());
  const [diagnostico, setDiagnostico] = useState('');
  const [savingConsulta, setSavingConsulta] = useState(false);
  const [consultaError, setConsultaError] = useState('');
  const [consultaSuccess, setConsultaSuccess] = useState('');

  const selectedMedico = useMemo(
    () => medicos.find((m) => m._id === selectedId) || null,
    [medicos, selectedId]
  );

  const filteredMedicos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return medicos;
    return medicos.filter(
      (m) =>
        m.nome.toLowerCase().includes(q) ||
        m.especialidade.toLowerCase().includes(q) ||
        m.crm.toLowerCase().includes(q)
    );
  }, [medicos, search]);

  const consultasByMedico = useMemo(() => {
    const map = new Map();
    for (const c of consultas) {
      const mId = c.medicoId?._id || c.medicoId;
      if (!mId) continue;
      if (!map.has(mId)) map.set(mId, []);
      map.get(mId).push(c);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(b.data) - new Date(a.data));
    }
    return map;
  }, [consultas]);

  const medicoConsultas = selectedMedico
    ? consultasByMedico.get(selectedMedico._id) || []
    : [];

  function openCreate() {
    setFormMode('create');
    setConfirmDelete(false);
    setNome('');
    setEspecialidade('');
    setCrm('');
    setDoctorError('');
  }

  function openEdit() {
    if (!selectedMedico) return;
    setFormMode('edit');
    setConfirmDelete(false);
    setNome(selectedMedico.nome);
    setEspecialidade(selectedMedico.especialidade);
    setCrm(selectedMedico.crm);
    setDoctorError('');
  }

  async function handleSaveDoctor(e) {
    e.preventDefault();
    setDoctorError('');
    setSavingDoctor(true);
    try {
      const payload = {
        nome: nome.trim(),
        especialidade: especialidade.trim(),
        crm: crm.trim().toUpperCase(),
      };
      if (formMode === 'create') {
        await api.createMedico(payload);
      } else if (formMode === 'edit' && selectedMedico) {
        await api.updateMedico(selectedMedico._id, payload);
      }
      await onRefresh();
      setFormMode(null);
    } catch (err) {
      setDoctorError(err.message);
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleDeleteDoctor() {
    if (!selectedMedico) return;
    setDoctorError('');
    setSavingDoctor(true);
    try {
      await api.deleteMedico(selectedMedico._id);
      setConfirmDelete(false);
      onSelect(null);
      await onRefresh();
    } catch (err) {
      setDoctorError(err.message);
    } finally {
      setSavingDoctor(false);
    }
  }

  async function handleCreateConsulta(e) {
    e.preventDefault();
    if (!selectedMedico) return;
    setConsultaError('');
    setConsultaSuccess('');

    if (!pacienteId) {
      setConsultaError('Selecione um paciente para receber a consulta.');
      return;
    }
    if (!diagnostico.trim()) {
      setConsultaError('Informe o diagnóstico do atendimento.');
      return;
    }

    setSavingConsulta(true);
    try {
      const isoDate = dataConsulta
        ? new Date(dataConsulta).toISOString()
        : new Date().toISOString();

      await api.createConsulta({
        medicoId: selectedMedico._id,
        pacienteId,
        data: isoDate,
        diagnostico: diagnostico.trim(),
      });

      const pacienteObj = pacientes.find((p) => p._id === pacienteId);
      setDiagnostico('');
      setDataConsulta(toDateTimeLocalValue());
      setConsultaSuccess(
        `Consulta registrada e enviada para ${pacienteObj?.nome || 'o paciente'}.`
      );
      await onRefresh();
      onConsultaCreated({
        medicoNome: selectedMedico.nome,
        pacienteNome: pacienteObj?.nome || 'Paciente',
      });
    } catch (err) {
      setConsultaError(err.message);
    } finally {
      setSavingConsulta(false);
    }
  }

  return (
    <div className="master-detail">
      {/* Lista Mestre de Médicos */}
      <aside className="panel" aria-label="Lista de médicos">
        <div className="panel-head">
          <h1 className="panel-title">Corpo Clínico</h1>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={15} strokeWidth={2} aria-hidden="true" />
            Novo Médico
          </button>
        </div>

        <div className="search-wrap">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Buscar por nome, CRM ou especialidade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar médicos"
          />
        </div>

        <div className="entity-list">
          {loading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="skeleton-line" style={{ width: '80%' }} />
              <div className="skeleton-line" style={{ width: '65%' }} />
              <div className="skeleton-line" style={{ width: '75%' }} />
            </div>
          ) : filteredMedicos.length === 0 ? (
            <div className="empty-state">
              <Stethoscope size={26} strokeWidth={1.6} aria-hidden="true" />
              <strong>Nenhum médico encontrado</strong>
              <p>
                {medicos.length === 0
                  ? 'Cadastre o primeiro médico para começar a gerar consultas.'
                  : 'Nenhum médico corresponde à sua busca.'}
              </p>
            </div>
          ) : (
            filteredMedicos.map((m) => {
              const count = (consultasByMedico.get(m._id) || []).length;
              const isActive = m._id === selectedId && formMode !== 'create';
              return (
                <button
                  key={m._id}
                  type="button"
                  className={`entity-item${isActive ? ' active' : ''}`}
                  onClick={() => {
                    onSelect(m._id);
                    setFormMode(null);
                    setConfirmDelete(false);
                    setDoctorError('');
                    setConsultaSuccess('');
                    setConsultaError('');
                  }}
                >
                  <div>
                    <div className="entity-name">{m.nome}</div>
                    <div className="entity-meta">
                      {m.especialidade} · <span className="mono">{m.crm}</span>
                    </div>
                  </div>
                  <span className="entity-badge">
                    {count} {count === 1 ? 'consulta' : 'consultas'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Dossiê do Médico / Formulário */}
      <section className="dossier" aria-label="Detalhes do médico">
        {formMode === 'create' || formMode === 'edit' ? (
          <form onSubmit={handleSaveDoctor} className="form-stack">
            <div className="dossier-head">
              <div>
                <h2 className="dossier-title">
                  {formMode === 'create' ? 'Cadastrar Novo Médico' : 'Editar Dados do Médico'}
                </h2>
                <p className="field-hint">
                  Preencha os dados profissionais conforme o registro do CRM.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setFormMode(null)}
              >
                Cancelar
              </button>
            </div>

            {doctorError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{doctorError}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="medico-nome">Nome completo</label>
              <input
                id="medico-nome"
                className="input"
                required
                placeholder="Ex.: Dra. Helena Vasconcelos"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div className="dossier-split">
              <div className="field">
                <label htmlFor="medico-esp">Especialidade</label>
                <input
                  id="medico-esp"
                  className="input"
                  required
                  placeholder="Ex.: Cardiologia"
                  value={especialidade}
                  onChange={(e) => setEspecialidade(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="medico-crm">CRM</label>
                <input
                  id="medico-crm"
                  className="input mono"
                  required
                  placeholder="123456-SP"
                  value={crm}
                  onChange={(e) => setCrm(e.target.value)}
                />
                <span className="field-hint">Formato: 3 a 6 dígitos + UF (ex.: 142890-SP)</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="submit" className="btn btn-primary" disabled={savingDoctor}>
                {savingDoctor
                  ? 'Salvando...'
                  : formMode === 'create'
                  ? 'Cadastrar Médico'
                  : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        ) : !selectedMedico ? (
          <div className="empty-state">
            <Stethoscope size={32} strokeWidth={1.5} aria-hidden="true" />
            <strong>Selecione um médico ou cadastre um novo</strong>
            <p>
              A partir da ficha de um médico selecionado você pode editar seus dados, gerar novas consultas para pacientes e consultar os atendimentos já realizados.
            </p>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} aria-hidden="true" />
              Cadastrar Médico
            </button>
          </div>
        ) : (
          <>
            <div className="dossier-head">
              <div>
                <h2 className="dossier-title">{selectedMedico.nome}</h2>
                <div className="dossier-subtitle">
                  <span>{selectedMedico.especialidade}</span>
                  <span>·</span>
                  <span className="mono">CRM {selectedMedico.crm}</span>
                </div>
              </div>

              <div className="dossier-actions">
                <button type="button" className="btn btn-secondary" onClick={openEdit}>
                  <Pencil size={14} aria-hidden="true" />
                  Editar
                </button>
                <button
                  type="button"
                  className="btn btn-danger-outline"
                  onClick={() => setConfirmDelete((v) => !v)}
                >
                  <Trash2 size={14} aria-hidden="true" />
                  Excluir
                </button>
              </div>
            </div>

            {doctorError && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{doctorError}</span>
              </div>
            )}

            {confirmDelete && (
              <div className="confirm-bar" role="alert">
                <span>
                  Confirmar exclusão de <strong>{selectedMedico.nome}</strong>?
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    disabled={savingDoctor}
                    onClick={handleDeleteDoctor}
                  >
                    {savingDoctor ? 'Excluindo...' : 'Confirmar Exclusão'}
                  </button>
                </div>
              </div>
            )}

            <div className="dossier-split">
              {/* Gerar Consulta */}
              <div className="section-block">
                <h3 className="section-heading">Gerar Nova Consulta</h3>

                {consultaError && (
                  <div className="alert alert-error" role="alert" style={{ marginBottom: '12px' }}>
                    <AlertCircle size={16} aria-hidden="true" />
                    <span>{consultaError}</span>
                  </div>
                )}

                {consultaSuccess && (
                  <div className="alert alert-success" role="status" style={{ marginBottom: '12px' }}>
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>{consultaSuccess}</span>
                  </div>
                )}

                {pacientes.length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px 12px' }}>
                    <strong>Nenhum paciente cadastrado</strong>
                    <p>
                      Cadastre ao menos um paciente na aba Pacientes antes de gerar uma consulta.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleCreateConsulta} className="form-stack">
                    <div className="field">
                      <label htmlFor="consulta-paciente">Paciente Destinatário</label>
                      <select
                        id="consulta-paciente"
                        className="select"
                        value={pacienteId}
                        onChange={(e) => setPacienteId(e.target.value)}
                        required
                      >
                        <option value="">Selecione um paciente...</option>
                        {pacientes.map((p) => (
                          <option key={p._id} value={p._id}>
                            {p.nome} ({formatCpf(p.cpf)})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field">
                      <label htmlFor="consulta-data">Data e Hora do Atendimento</label>
                      <input
                        id="consulta-data"
                        type="datetime-local"
                        className="input mono"
                        value={dataConsulta}
                        onChange={(e) => setDataConsulta(e.target.value)}
                        required
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="consulta-diag">Diagnóstico</label>
                      <textarea
                        id="consulta-diag"
                        className="textarea"
                        required
                        placeholder="Descreva o diagnóstico e conduta do atendimento..."
                        value={diagnostico}
                        onChange={(e) => setDiagnostico(e.target.value)}
                      />
                    </div>

                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={savingConsulta}
                    >
                      <Send size={14} aria-hidden="true" />
                      {savingConsulta ? 'Registrando...' : 'Gerar e Enviar Consulta'}
                    </button>
                  </form>
                )}
              </div>

              {/* Consultas Realizadas pelo Médico */}
              <div className="section-block">
                <h3 className="section-heading">
                  <span>Consultas Realizadas</span>
                  <span className="entity-badge">{medicoConsultas.length}</span>
                </h3>

                {medicoConsultas.length === 0 ? (
                  <div className="empty-state" style={{ padding: '20px 12px' }}>
                    <strong>Nenhuma consulta realizada</strong>
                    <p>As consultas geradas por este médico aparecerão aqui em ordem cronológica.</p>
                  </div>
                ) : (
                  <div className="consult-list">
                    {medicoConsultas.map((c) => (
                      <div key={c._id} className="consult-row">
                        <div className="consult-row-top">
                          <strong>{c.pacienteId?.nome || 'Paciente removido'}</strong>
                          <span className="mono field-hint">{formatDate(c.data, true)}</span>
                        </div>
                        <p className="consult-diag">{c.diagnostico}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
