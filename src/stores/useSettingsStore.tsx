import { create } from 'zustand';

interface SettingsState {
  rpcUrl: string;
  setRpcUrl: (rpcUrl: string) => void;

  pythMode: 'hermes' | 'pythnet';
  setPythMode: (mode: 'hermes' | 'pythnet') => void;

  pnlSettings: {
    pnlWithFees: boolean;
    setPnlWithFees: (pnlWithFees: boolean) => void;

  };

  slippageTolerance: number;
  setSlippageTolerance: (slippageTolerance: number) => void;

  priorityFee: number;
  setPriorityFee: (priorityFee: number) => void;

  showChartPositions: boolean;
  setShowChartPositions: (showChartPositions: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  rpcUrl: process.env.NEXT_PUBLIC_RPC_URL || 'https://api.devnet.solana.com',
  setRpcUrl: (rpcUrl: string) => set({ rpcUrl }),

  pythMode: 'hermes',
  setPythMode: (mode: 'hermes' | 'pythnet') => set({ pythMode: mode }),

  pnlSettings: {
    pnlWithFees: true,
    setPnlWithFees: (pnlWithFees: boolean) => set((state) => ({ 
      pnlSettings: { ...state.pnlSettings, pnlWithFees } 
    })),
  },

  slippageTolerance: 0.01,
  setSlippageTolerance: (slippageTolerance: number) => set({ slippageTolerance }),

  priorityFee: 0.000000001,
  setPriorityFee: (priorityFee: number) => set({ priorityFee }),

  showChartPositions: true,
  setShowChartPositions: (showChartPositions: boolean) => set({ showChartPositions }),
}));
