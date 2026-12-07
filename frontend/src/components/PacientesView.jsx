import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  api,
  formatCpf,
  formatDate,
  toDateInputValue,
} from '../api/client.js';

export default function PacientesView({
  pacientes,
  consultas,
  selectedId,
  onSelect,
  onRefresh,
  loading,
}) {
  const [search, setSearch] = useState('');
  const [formMode, setFormMode] = useState(null); // null | 'create' | 'edit'
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [nome, setNome] = useState('');
  const [cpf, setCpf] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const selectedPaciente = useMemo(
    () => pacientes.find((p) => p._id === selectedId) || null,
    [pacientes, selectedId]
  );

  const filteredPacientes = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pacientes;
    return pacientes.filter(
      (p) =>
        p.nome.toLowerCase().includes(q) ||
        String(p.cpf).includes(q.replace(/\D/g, '') || q)
    );
  }, [pacientes, search]);

  const consultasByPaciente = useMemo(() => {
    const map = new Map();
    for (const c of consultas) {
      const pId = c.pacienteId?._id || c.pacienteId;
      if (!pId) continue;
      if (!map.has(pId)) map.set(pId, []);
      map.get(pId).push(c);
    }
    for (const list of map.values()) {
      list.sort((a, b) => new Date(b.data) - new Date(a.data));
    }
    return map;
  }, [consultas]);

  const pacienteConsultas = selectedPaciente
    ? consultasByPaciente.get(selectedPaciente._id) || []
    : [];

  function openCreate() {
    setFormMode('create');
    setConfirmDelete(false);
    setNome('');
    setCpf('');
    setDataNascimento('');
    setError('');
  }

  function openEdit() {
    if (!selectedPaciente) return;
    setFormMode('edit');
    setConfirmDelete(false);
    setNome(selectedPaciente.nome);
    setCpf(selectedPaciente.cpf);
    setDataNascimento(toDateInputValue(selectedPaciente.dataNascimento));
    setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    const digitsCpf = cpf.replace(/\D/g, '');
    if (digitsCpf.length !== 11) {
      setError('O CPF deve conter exatamente 11 dígitos numéricos.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nome: nome.trim(),
        cpf: digitsCpf,
        dataNascimento,
      };
      if (formMode === 'create') {
        await api.createPaciente(payload);
      } else if (formMode === 'edit' && selectedPaciente) {
        await api.updatePaciente(selectedPaciente._id, payload);
      }
      await onRefresh();
      setFormMode(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!selectedPaciente) return;
    setError('');
    setSaving(true);
    try {
      await api.deletePaciente(selectedPaciente._id);
      setConfirmDelete(false);
      onSelect(null);
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="master-detail">
      {/* Lista Mestre de Pacientes */}
      <aside className="panel" aria-label="Lista de pacientes">
        <div className="panel-head">
          <h1 className="panel-title">Pacientes</h1>
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={15} strokeWidth={2} aria-hidden="true" />
            Novo Paciente
          </button>
        </div>

        <div className="search-wrap">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            className="search-input"
            placeholder="Buscar por nome ou CPF..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar pacientes"
          />
        </div>

        <div className="entity-list">
          {loading ? (
            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="skeleton-line" style={{ width: '80%' }} />
              <div className="skeleton-line" style={{ width: '65%' }} />
              <div className="skeleton-line" style={{ width: '75%' }} />
            </div>
          ) : filteredPacientes.length === 0 ? (
            <div className="empty-state">
              <Users size={26} strokeWidth={1.6} aria-hidden="true" />
              <strong>Nenhum paciente encontrado</strong>
              <p>
                {pacientes.length === 0
                  ? 'Cadastre um paciente para que os médicos possam gerar consultas para ele.'
                  : 'Nenhum paciente corresponde à sua busca.'}
              </p>
            </div>
          ) : (
            filteredPacientes.map((p) => {
              const count = (consultasByPaciente.get(p._id) || []).length;
              const isActive = p._id === selectedId && formMode !== 'create';
              return (
                <button
                  key={p._id}
                  type="button"
                  className={`entity-item${isActive ? ' active' : ''}`}
                  onClick={() => {
                    onSelect(p._id);
                    setFormMode(null);
                    setConfirmDelete(false);
                    setError('');
                  }}
                >
                  <div>
                    <div className="entity-name">{p.nome}</div>
                    <div className="entity-meta">
                      CPF <span className="mono">{formatCpf(p.cpf)}</span> · Nasc.{' '}
                      <span className="mono">{formatDate(p.dataNascimento)}</span>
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

      {/* Dossiê do Paciente / Formulário */}
      <section className="dossier" aria-label="Prontuário do paciente">
        {formMode === 'create' || formMode === 'edit' ? (
          <form onSubmit={handleSave} className="form-stack">
            <div className="dossier-head">
              <div>
                <h2 className="dossier-title">
                  {formMode === 'create' ? 'Cadastrar Novo Paciente' : 'Editar Dados do Paciente'}
                </h2>
                <p className="field-hint">
                  Informe os dados pessoais do paciente para o prontuário clínico.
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

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <div className="field">
              <label htmlFor="paciente-nome">Nome completo</label>
              <input
                id="paciente-nome"
                className="input"
                required
                placeholder="Ex.: João Pedro Almeida"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />
            </div>

            <div className="dossier-split">
              <div className="field">
                <label htmlFor="paciente-cpf">CPF (11 dígitos)</label>
                <input
                  id="paciente-cpf"
                  className="input mono"
                  required
                  maxLength={14}
                  placeholder="38492011209"
                  value={cpf}
                  onChange={(e) => setCpf(e.target.value)}
                />
                <span className="field-hint">Apenas os 11 números (único por paciente)</span>
              </div>

              <div className="field">
                <label htmlFor="paciente-nasc">Data de Nascimento</label>
                <input
                  id="paciente-nasc"
                  type="date"
                  className="input mono"
                  required
                  value={dataNascimento}
                  onChange={(e) => setDataNascimento(e.target.value)}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '6px' }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? 'Salvando...'
                  : formMode === 'create'
                  ? 'Cadastrar Paciente'
                  : 'Salvar Alterações'}
              </button>
            </div>
          </form>
        ) : !selectedPaciente ? (
          <div className="empty-state">
            <Users size={32} strokeWidth={1.5} aria-hidden="true" />
            <strong>Selecione um paciente ou cadastre um novo</strong>
            <p>
              Ao selecionar um paciente você visualiza seus dados cadastrais e todas as consultas recebidas com data, médico responsável e diagnóstico.
            </p>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={15} aria-hidden="true" />
              Cadastrar Paciente
            </button>
          </div>
        ) : (
          <>
            <div className="dossier-head">
              <div>
                <h2 className="dossier-title">{selectedPaciente.nome}</h2>
                <div className="dossier-subtitle">
                  <span>
                    CPF: <strong className="mono">{formatCpf(selectedPaciente.cpf)}</strong>
                  </span>
                  <span>·</span>
                  <span>
                    Nascimento:{' '}
                    <strong className="mono">{formatDate(selectedPaciente.dataNascimento)}</strong>
                  </span>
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

            {error && (
              <div className="alert alert-error" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            {confirmDelete && (
              <div className="confirm-bar" role="alert">
                <span>
                  Confirmar exclusão de <strong>{selectedPaciente.nome}</strong>?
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
                    disabled={saving}
                    onClick={handleDelete}
                  >
                    {saving ? 'Excluindo...' : 'Confirmar Exclusão'}
                  </button>
                </div>
              </div>
            )}

            {/* Consultas Recebidas pelo Paciente */}
            <div className="section-block">
              <h3 className="section-heading">
                <span>Consultas Recebidas</span>
                <span className="entity-badge">{pacienteConsultas.length}</span>
              </h3>

              {pacienteConsultas.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px 12px' }}>
                  <strong>Nenhuma consulta recebida ainda</strong>
                  <p>
                    Para gerar uma consulta para {selectedPaciente.nome}, selecione um médico na aba Médicos.
                  </p>
                </div>
              ) : (
                <div className="ledger-table-wrap">
                  <table className="ledger-table">
                    <thead>
                      <tr>
                        <th>Data do Atendimento</th>
                        <th>Médico que Atendeu</th>
                        <th>Diagnóstico</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pacienteConsultas.map((c) => (
                        <tr key={c._id}>
                          <td className="mono">{formatDate(c.data, true)}</td>
                          <td>
                            <div style={{ fontWeight: 600 }}>
                              {c.medicoId?.nome || 'Médico removido'}
                            </div>
                            {c.medicoId?.especialidade && (
                              <div className="field-hint">
                                {c.medicoId.especialidade} ·{' '}
                                <span className="mono">{c.medicoId.crm}</span>
                              </div>
                            )}
                          </td>
                          <td style={{ lineHeight: 1.5 }}>{c.diagnostico}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
