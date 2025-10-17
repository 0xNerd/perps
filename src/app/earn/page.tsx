'use client'

import { useModalStore } from '@/stores/useModalStore';
import LoginSidebar from '@/components/login/LoginSidebar';

import { usePreventScroll } from "@/hooks/usePreventScroll";
import CreateTrader from '@/components/CreateTrader';


export default function CreatePage() {
  const { isLoginModalOpen, closeLoginModal } = useModalStore();
  usePreventScroll(isLoginModalOpen);

  return (
    <div className={`flex flex-col flex-1 h-full w-full bg-[#0e151c] ${
      isLoginModalOpen ? 'overflow-hidden' : ''
    }`}>
      {/* Add your create page content here */}
      <CreateTrader />
      {isLoginModalOpen && (
        <LoginSidebar 
          isOpen={isLoginModalOpen}
          onClose={closeLoginModal}
        />
      )}
    </div>
  );
}