import { useMemo, useState } from 'react';
import { ArrowUpDown, ClipboardList, Search } from 'lucide-react';
import { formatDate } from '../api/client.js';

export default function ConsultasView({ consultas, loading, lastCreatedId }) {
  const [query, setQuery] = useState('');
  const [ascending, setAscending] = useState(false);

  const sortedAndFiltered = useMemo(() => {
    const term = query.trim().toLowerCase();
    const filtered = consultas.filter((c) => {
      if (!term) return true;
      const medicoNome = (c.medicoId?.nome || '').toLowerCase();
      const pacienteNome = (c.pacienteId?.nome || '').toLowerCase();
      const diag = (c.diagnostico || '').toLowerCase();
      return (
        medicoNome.includes(term) ||
        pacienteNome.includes(term) ||
        diag.includes(term)
      );
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.data).getTime();
      const timeB = new Date(b.data).getTime();
      return ascending ? timeA - timeB : timeB - timeA;
    });
  }, [consultas, query, ascending]);

  return (
    <section className="panel" aria-label="Histórico cronológico de consultas">
      <div className="panel-head">
        <div>
          <h1 className="panel-title">Histórico Geral de Consultas</h1>
          <p className="field-hint">
            Registro cronológico somente leitura de todas as consultas geradas por médicos e recebidas por pacientes.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setAscending((prev) => !prev)}
        >
          <ArrowUpDown size={15} strokeWidth={1.85} aria-hidden="true" />
          {ascending ? 'Mais antigas primeiro' : 'Mais recentes primeiro'}
        </button>
      </div>

      <div className="search-wrap">
        <Search size={15} className="search-icon" aria-hidden="true" />
        <input
          type="search"
          className="search-input"
          placeholder="Filtrar por médico, paciente ou diagnóstico..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Filtrar consultas"
        />
      </div>

      {loading ? (
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="skeleton-line" style={{ width: '100%' }} />
          <div className="skeleton-line" style={{ width: '92%' }} />
          <div className="skeleton-line" style={{ width: '85%' }} />
        </div>
      ) : sortedAndFiltered.length === 0 ? (
        <div className="empty-state">
          <ClipboardList size={28} strokeWidth={1.6} aria-hidden="true" />
          <strong>Nenhuma consulta encontrada</strong>
          <p>
            {consultas.length === 0
              ? 'Ainda não há consultas registradas. Selecione um médico na aba Médicos para gerar a primeira consulta.'
              : 'Nenhum atendimento corresponde ao filtro digitado.'}
          </p>
        </div>
      ) : (
        <div className="ledger-table-wrap">
          <table className="ledger-table">
            <thead>
              <tr>
                <th>Data do Atendimento</th>
                <th>Médico Responsável</th>
                <th>Paciente</th>
                <th>Diagnóstico</th>
              </tr>
            </thead>
            <tbody>
              {sortedAndFiltered.map((c) => {
                const isHighlighted = lastCreatedId && c._id === lastCreatedId;
                return (
                  <tr key={c._id} className={isHighlighted ? 'highlight-row' : undefined}>
                    <td className="mono">{formatDate(c.data, true)}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {c.medicoId?.nome || 'Médico removido'}
                      </div>
                      {c.medicoId?.crm && (
                        <div className="field-hint mono">
                          {c.medicoId.crm} · {c.medicoId.especialidade}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>
                        {c.pacienteId?.nome || 'Paciente removido'}
                      </div>
                    </td>
                    <td style={{ maxWidth: '42ch', lineHeight: 1.5 }}>{c.diagnostico}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
