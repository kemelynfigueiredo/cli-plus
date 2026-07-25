import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

export default function usePacientes() {
  const [pacientes, setPacientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPacientes = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/pacientes` , { signal });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erro ao carregar pacientes");
      }
      const data = await res.json();
      setPacientes(data || []);
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchPacientes(ctrl.signal);
    return () => ctrl.abort();
  }, [fetchPacientes]);

  return { pacientes, loading, error, refresh: () => fetchPacientes() };
}
