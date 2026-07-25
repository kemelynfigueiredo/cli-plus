import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "../views/login/Login";

import AgendamentoForm from "../views/agendamento/AgendamentoForm";
import ConsultasAgendadas from "../views/agendamento/ConsultasAgendadas";
import PacienteList from "../views/paciente/PacienteList";

export default function AppRoutes() {

  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/agendamento"
          element={<AgendamentoForm />}
        />

        <Route
          path="/pacientes"
          element={<PacienteList />}
        />

        <Route
          path="/consultas-agendadas"
          element={<ConsultasAgendadas />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>

    </BrowserRouter>
  );
}