'use client'

import { useModalStore } from '@/stores/useModalStore';
import LoginSidebar from '@/components/login/LoginSidebar';
import { DynamicTitle } from '@/components/DynamicTitle';
import { useHydrateStore } from "@/hooks/useHydrateStore";
import { usePreventScroll } from "@/hooks/usePreventScroll";
import PerpPageV1 from '@/components/PerpPageV1';
import { Header } from '@/components/Header';


const StoreUpdater = () => {
  useHydrateStore();
  return null;
};

export default function TradePage() {
  const { isLoginModalOpen, closeLoginModal } = useModalStore();
  usePreventScroll(isLoginModalOpen);

  return (
    <div className={`trade-page flex flex-col h-screen w-full bg-[#0e151c] ${
      isLoginModalOpen ? 'overflow-hidden' : ''
    }`}>
      <Header />
      <DynamicTitle />
      <StoreUpdater />
      <div className="flex-1 relative lg:static">
        <PerpPageV1 />
      </div>
      {isLoginModalOpen && (
        <LoginSidebar 
          isOpen={isLoginModalOpen}
          onClose={closeLoginModal}
        />
      )}
    </div>
  );
}