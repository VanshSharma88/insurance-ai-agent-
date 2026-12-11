import { createContext, useContext } from "react";
import type { BackendHealth } from "../types/dashboard";

export interface BackendContextValue {
  online: boolean;
  loading: boolean;
  health: BackendHealth | null;
  refreshHealth: () => Promise<void>;
}

export const BackendContext = createContext<BackendContextValue>({
  online: false,
  loading: true,
  health: null,
  refreshHealth: async () => {},
});

export function useBackendHealth() {
  return useContext(BackendContext);
}
