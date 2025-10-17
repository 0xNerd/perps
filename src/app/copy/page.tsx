'use client'

import { useModalStore } from '@/stores/useModalStore';
import LoginSidebar from '@/components/login/LoginSidebar';
import { useHydrateStore } from "@/hooks/useHydrateStore";
import { usePreventScroll } from "@/hooks/usePreventScroll";
import CopyTradingHome from '@/components/TraderHome';
import { Header } from '@/components/Header';

const StoreUpdater = () => {
  useHydrateStore();
  return null;
};

export default function CopyTradingPage() {
  const { isLoginModalOpen, closeLoginModal } = useModalStore();
  usePreventScroll(isLoginModalOpen);

  return (
    <div className={`flex flex-col flex-1 h-full w-full bg-[#0e151c] ${
      isLoginModalOpen ? 'overflow-hidden' : ''
    }`}>
      <Header />
      <StoreUpdater />
      <CopyTradingHome />
      {isLoginModalOpen && (
        <LoginSidebar 
          isOpen={isLoginModalOpen}
          onClose={closeLoginModal}
        />
      )}
    </div>
  );
}