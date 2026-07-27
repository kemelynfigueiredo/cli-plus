import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

// 🚀 Cache global na memória: continua vivo mesmo se o usuário mudar de página
let consultasCache = null;

export default function useConsultas() {
  const [consultas, setConsultas] = useState(consultasCache || []);
  const [loading, setLoading] = useState(!consultasCache);
  const [error, setError] = useState(null);

  const fetchConsultas = useCallback(async (force = false) => {
    // Se já temos cache e não é um refresh manual, entrega os dados NA HORA
    if (!force && consultasCache) {
      setConsultas(consultasCache);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch("/consultas");

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erro ao buscar consultas");
      }

      const data = await res.json();
      const listaConsultas = Array.isArray(data) ? data : [];

      consultasCache = listaConsultas; // Salva no cache em memória
      setConsultas(listaConsultas);
    } catch (e) {
      setError(e.message || "Erro ao carregar consultas");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Só faz requisição se não tiver nada no cache
    if (!consultasCache) {
      fetchConsultas();
    }
  }, []);

  const refresh = useCallback(() => {
    consultasCache = null;
    return fetchConsultas(true);
  }, [fetchConsultas]);

  return {
    consultas,
    loading,
    error,
    refresh,
  };
}