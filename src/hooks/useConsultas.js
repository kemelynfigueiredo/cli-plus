import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

export default function useConsultas() {
  const [consultas, setConsultas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchConsultas = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/consultas", { signal });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erro ao buscar consultas");
      }
      const data = await res.json();
      setConsultas(data || []);
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchConsultas(ctrl.signal);
    return () => ctrl.abort();
  }, [fetchConsultas]);

  return {
    consultas,
    loading,
    error,
    refresh: () => fetchConsultas()
  };
}
