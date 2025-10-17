import { create } from 'zustand';
import { TraderAccount } from '@/lib/TraderAccount';
import { DepositAccount } from '@/lib/DepositAccount';

interface ModalState {
  isLoginModalOpen: boolean;
  isCopyTradeModalOpen: boolean;
  selectedTrader: TraderAccount | null;
  selectedDeposit: DepositAccount | null;
  openLoginModal: () => void;
  closeLoginModal: () => void;
  openCopyTradeModal: (trader: TraderAccount, deposit?: DepositAccount) => void;
  closeCopyTradeModal: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isLoginModalOpen: false,
  isCopyTradeModalOpen: false,
  selectedTrader: null,
  selectedDeposit: null,
  openLoginModal: () => set({ isLoginModalOpen: true }),
  closeLoginModal: () => set({ isLoginModalOpen: false }),
  openCopyTradeModal: (trader, deposit) => set({ isCopyTradeModalOpen: true, selectedTrader: trader, selectedDeposit: deposit }),
  closeCopyTradeModal: () => set({ isCopyTradeModalOpen: false, selectedTrader: null, selectedDeposit: null }),
})); 