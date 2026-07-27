import { useEffect, useState, useCallback, useRef } from "react";
import { apiFetch } from "../services/api";

const normalizeCPF = (value) => value.replace(/\D/g, "");

export default function usePaciente(cpf) {
  const [paciente, setPaciente] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [cpfDebounce, setCpfDebounce] = useState("");

  const cache = useRef(new Map());
  const ultimoCpf = useRef("");

  // Debounce do input de CPF
  useEffect(() => {
    const timer = setTimeout(() => {
      setCpfDebounce(cpf || "");
    }, 400);

    return () => clearTimeout(timer);
  }, [cpf]);

  // Função central de busca
  const fetchPaciente = useCallback(async (cpfValue, signal) => {
    const cpfLimpo = normalizeCPF(cpfValue || "");

    if (cpfLimpo.length !== 11) {
      setPaciente(null);
      setError(null);
      setLoading(false);
      ultimoCpf.current = "";
      return;
    }

    // Cache hit
    if (cache.current.has(cpfLimpo)) {
      setPaciente(cache.current.get(cpfLimpo));
      setError(null);
      setLoading(false);
      return;
    }

    // Evita refazer chamada pro mesmo CPF se não for um refresh
    if (ultimoCpf.current === cpfLimpo) {
      return;
    }

    ultimoCpf.current = cpfLimpo;
    setLoading(true);
    setError(null);

    try {
      const res = await apiFetch(`/pacientes/${encodeURIComponent(cpfLimpo)}`, {
        signal,
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Paciente não encontrado");
      }

      const data = await res.json();

      // Atualiza cache e estado se não foi abortado
      cache.current.set(cpfLimpo, data);
      if (!signal?.aborted) {
        setPaciente(data);
      }
    } catch (e) {
      if (e.name !== "AbortError" && !signal?.aborted) {
        setError(e.message || "Erro ao buscar paciente");
        setPaciente(null);
        ultimoCpf.current = ""; // Permite tentar novamente após erro
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  // Effect para gatilho do debounce
  useEffect(() => {
    const controller = new AbortController();
    fetchPaciente(cpfDebounce, controller.signal);

    return () => controller.abort();
  }, [cpfDebounce, fetchPaciente]);

  // Função para recarregar forçado
  const refresh = useCallback(() => {
    const cpfLimpo = normalizeCPF(cpf || "");
    if (cpfLimpo.length !== 11) return;

    cache.current.delete(cpfLimpo);
    ultimoCpf.current = "";
    fetchPaciente(cpfLimpo);
  }, [cpf, fetchPaciente]);

  return { paciente, loading, error, refresh };
}