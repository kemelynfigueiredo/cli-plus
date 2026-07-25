import { useEffect, useState, useCallback } from "react";
import { apiFetch } from "../services/api";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMe = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch("/me", { signal });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Erro ao obter usuário");
      }
      const data = await res.json();
      setUser(data);
    } catch (e) {
      if (e.name !== "AbortError") setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchMe(ctrl.signal);
    return () => ctrl.abort();
  }, [fetchMe]);

  return { user, loading, error, refresh: () => fetchMe() };
}
