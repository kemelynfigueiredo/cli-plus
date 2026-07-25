import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

export default function usePaciente(cpf) {
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPaciente = useCallback(async (cpfValue, signal) => {
    if (!cpfValue) return;
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/pacientes/${encodeURIComponent(cpfValue)}`, { signal });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Paciente não encontrado");
      }
      const data = await res.json();
      setPaciente(data);
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    if (cpf) fetchPaciente(cpf, ctrl.signal);
    return () => ctrl.abort();
  }, [cpf, fetchPaciente]);

  return { paciente, loading, error, refresh: () => fetchPaciente(cpf) };
}
