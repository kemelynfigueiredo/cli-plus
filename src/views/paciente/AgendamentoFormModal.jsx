import AgendamentoForm from "../agendamento/AgendamentoForm";

export default function AgendamentoFormModal({ pacienteInicial, onSuccess }) {
  return (
    <AgendamentoForm
      compact
      pacienteInicial={pacienteInicial}
      onSuccess={onSuccess}
    />
  );
}
