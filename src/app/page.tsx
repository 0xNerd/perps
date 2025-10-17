'use client'

import { useModalStore } from '@/stores/useModalStore';
import LoginSidebar from '@/components/login/LoginSidebar';
import { useHydrateStore } from "@/hooks/useHydrateStore";
import { usePreventScroll } from "@/hooks/usePreventScroll";
import HomePage from '@/components/HomeV1';


export default function Home() {
  const { isLoginModalOpen, closeLoginModal } = useModalStore();
  usePreventScroll(isLoginModalOpen);

  return (
    <div className={`flex flex-col flex-1 h-full w-full ${
      isLoginModalOpen ? 'overflow-hidden' : ''
    }`}>
      {/* Add your liquidity page content here */}
      <HomePage />
      {isLoginModalOpen && (
        <LoginSidebar 
          isOpen={isLoginModalOpen}
          onClose={closeLoginModal}
        />
      )}
    </div>
  );
}