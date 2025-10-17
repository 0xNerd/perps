'use client'

import { useModalStore } from '@/stores/useModalStore';
import LoginSidebar from '@/components/login/LoginSidebar';
import { useHydrateStore } from "@/hooks/useHydrateStore";
import { usePreventScroll } from "@/hooks/usePreventScroll";
import LiquidityHome from '@/components/LiquidityHome';
import { Header } from '@/components/Header';
import { Suspense } from 'react';

const StoreUpdater = () => {
  useHydrateStore();
  return null;
};

// Loading component
const LoadingState = () => (
  <div className="flex flex-col flex-1 h-full w-full bg-[#0e151c]">
    <Header />
    <div className="flex items-center justify-center flex-1">
      <div className="text-white/50">Loading...</div>
    </div>
  </div>
);

export default function LiquidityPage() {
  const { isLoginModalOpen, closeLoginModal } = useModalStore();
  usePreventScroll(isLoginModalOpen);

  return (
    <Suspense fallback={<LoadingState />}>
      <div className={`flex flex-col flex-1 h-full w-full bg-[#0e151c] ${
        isLoginModalOpen ? 'overflow-hidden' : ''
      }`}>
        <Header />
        <StoreUpdater />
        <LiquidityHome />
        {isLoginModalOpen && (
          <LoginSidebar 
            isOpen={isLoginModalOpen}
            onClose={closeLoginModal}
          />
        )}
      </div>
    </Suspense>
  );
}