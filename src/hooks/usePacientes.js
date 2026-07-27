import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

// Cache global na memória para ser instantâneo após a 1ª chamada
let pacientesCache = null;

export default function usePacientes() {
  const [pacientes, setPacientes] = useState(pacientesCache || []);
  const [loading, setLoading] = useState(!pacientesCache);
  const [error, setError] = useState(null);

  // 1. useCallback SEM DEPENDÊNCIAS instáveis
  const fetchPacientes = useCallback(async (force = false) => {
    if (!force && pacientesCache) {
      setPacientes(pacientesCache);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch("/pacientes");

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erro ao carregar pacientes");
      }

      const data = await res.json();
      const lista = Array.isArray(data) ? data : [];

      pacientesCache = lista;
      setPacientes(lista);
    } catch (e) {
      setError(e.message || "Erro ao buscar pacientes");
    } finally {
      setLoading(false);
    }
  }, []);

  // 2. useEffect com array de dependências VAZIO para rodar uma vez só na montagem
  useEffect(() => {
    if (!pacientesCache) {
      fetchPacientes();
    }
  }, []);

  // 3. Função de recarregar manual
  const refresh = useCallback(() => {
    pacientesCache = null;
    return fetchPacientes(true);
  }, [fetchPacientes]);

  return {
    pacientes,
    loading,
    error,
    refresh,
  };
}