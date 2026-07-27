import { useEffect, useState, useCallback, useRef } from "react";
import { apiFetch } from "../services/api";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const cache = useRef(null);
  const carregando = useRef(false);

  const fetchMe = useCallback(async (signal, force = false) => {
    if (!force && cache.current) {
      setUser(cache.current);
      setLoading(false);
      return;
    }

    if (carregando.current) return;

    carregando.current = true;
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch("/me", { signal });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.erro || err.message || "Erro ao obter dados do usuário");
      }

      const data = await res.json();

      cache.current = data;
      
      if (!signal?.aborted) {
        setUser(data);
      }
    } catch (e) {
      if (e.name !== "AbortError" && !signal?.aborted) {
        setError(e.message || "Falha na autenticação");
        setUser(null);
      }
    } finally {
      carregando.current = false;
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchMe(controller.signal);

    return () => controller.abort();
  }, [fetchMe]);

  const refresh = useCallback(() => {
    cache.current = null;
    const controller = new AbortController();
    fetchMe(controller.signal, true);
  }, [fetchMe]);

  return {
    user,
    loading,
    error,
    refresh,
  };
}