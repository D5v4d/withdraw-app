import { create } from "zustand";

export type WithdrawState = "idle" | "loading" | "success" | "error";

interface WithdrawStore {
  state: WithdrawState;
  lastWithdrawal: any | null;
  error: string | null;
  setState: (state: WithdrawState) => void;
  setLastWithdrawal: (w: any) => void;
  setError: (err: string | null) => void;
}

export const useWithdrawStore = create<WithdrawStore>((set) => ({
  state: "idle",
  lastWithdrawal: null,
  error: null,
  setState: (state) => set({ state }),
  setLastWithdrawal: (lastWithdrawal) => set({ lastWithdrawal }),
  setError: (error) => set({ error }),
}));