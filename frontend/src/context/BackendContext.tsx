import { useEffect, useState, useCallback, type ReactNode } from "react";
import { fetchHealth } from "../services/api";
import type { BackendHealth } from "../types/dashboard";
import { BackendContext } from "./backendHealthContext";

export function BackendProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [health, setHealth] = useState<BackendHealth | null>(null);

  const refreshHealth = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealth(data);
      setOnline(true);
    } catch {
      setHealth(null);
      setOnline(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const poll = () => {
      fetchHealth()
        .then((data) => {
          if (cancelled) return;
          setHealth(data);
          setOnline(true);
        })
        .catch(() => {
          if (cancelled) return;
          setHealth(null);
          setOnline(false);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    poll();
    const interval = setInterval(poll, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <BackendContext.Provider value={{ online, loading, health, refreshHealth }}>
      {children}
    </BackendContext.Provider>
  );
}
